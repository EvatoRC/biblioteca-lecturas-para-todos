import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { graphql, http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { registrarPeticiones, renderApp } from '../../test/utilidades'
import { crearStore } from '../../store'
import { seleccionarGenero } from '../../store/filtrosSlice'

const tarjetas = () => screen.getAllByRole('article')
const titulos = () => tarjetas().map((t) => within(t).getByRole('heading').textContent)

describe('Libros por género', () => {
  test('muestra como máximo 10 libros del género, con copias, ISBN y quién los tiene', async () => {
    renderApp('/libros')
    expect(document.title).toBe('Libros por género | Lecturas para Todos')
    expect(await screen.findByText('Mostrando 10 de 12 libros (máximo 10 por género)')).toBeInTheDocument()
    expect(tarjetas()).toHaveLength(10)

    const cienAnios = tarjetas()[0]
    expect(within(cienAnios).getByRole('link', { name: 'Cien años de soledad' })).toHaveAttribute('href', '/libros/9789561001374')
    expect(cienAnios).toHaveTextContent('ISBN 978-956-100137-4')
    expect(cienAnios).toHaveTextContent('3 prestadas')
    expect(cienAnios).toHaveTextContent('Sin copias disponibles')
    expect(within(cienAnios).getByRole('link', { name: /Florencia Muñoz/ })).toHaveAttribute('href', '/usuarios/U005')
  })

  test('los chips de género vienen por REST y cambiar de género hace una consulta GraphQL nueva', async () => {
    const peticiones = registrarPeticiones()
    renderApp('/libros')
    await screen.findByText(/Mostrando 10 de 12/)

    await userEvent.click(screen.getByRole('button', { name: /Poesía/ }))
    expect(await screen.findByRole('heading', { name: 'Poesía' })).toBeInTheDocument()
    expect(screen.getByText('3 libros')).toBeInTheDocument()
    expect(titulos()).toContain('Altazor')

    // Volver a un género ya consultado usa la caché de Apollo
    await userEvent.click(screen.getByRole('button', { name: /Ficción/ }))
    expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument()
    expect(peticiones.filter((p) => p.startsWith('GraphQL'))).toEqual(['GraphQL LibrosPorGenero', 'GraphQL LibrosPorGenero'])
    expect(peticiones).toContain('REST /api/generos')
  })

  test('busca por autor y filtra los que tienen copias disponibles; "Limpiar filtros" los quita', async () => {
    renderApp('/libros')
    await screen.findByText(/Mostrando 10 de 12/)

    await userEvent.type(screen.getByPlaceholderText('Buscar por título, autor o ISBN'), 'garcia marquez')
    expect(titulos()).toEqual(['Cien años de soledad', 'El amor en los tiempos del cólera'])
    expect(screen.getByText(/2 con los filtros aplicados/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Solo con copias disponibles' }))
    expect(titulos()).toEqual(['El amor en los tiempos del cólera'])

    await userEvent.type(screen.getByPlaceholderText('Buscar por título, autor o ISBN'), 'xyz')
    expect(screen.getByText('Ningún libro de este género coincide con los filtros.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(tarjetas()).toHaveLength(10)
  })

  test('la búsqueda se conserva al volver al primer género sin haberlo elegido antes', async () => {
    renderApp('/libros')
    await screen.findByText(/Mostrando 10 de 12/)
    await userEvent.type(screen.getByPlaceholderText('Buscar por título, autor o ISBN'), 'rayuela')
    await userEvent.click(screen.getByRole('link', { name: 'Rayuela' }))
    await userEvent.click(await screen.findByRole('link', { name: '← Volver a Ficción' }))
    expect(await screen.findByPlaceholderText('Buscar por título, autor o ISBN')).toHaveValue('rayuela')
  })

  test('el género y los filtros se conservan al ir al detalle y volver (Redux)', async () => {
    renderApp('/libros')
    await userEvent.click(await screen.findByRole('button', { name: /Misterio/ }))
    await userEvent.type(screen.getByPlaceholderText('Buscar por título, autor o ISBN'), 'christie')
    await waitFor(() => expect(tarjetas()).toHaveLength(2))

    await userEvent.click(screen.getByRole('link', { name: 'Diez negritos' }))
    await userEvent.click(await screen.findByRole('link', { name: '← Volver a Misterio' }))
    expect(await screen.findByRole('heading', { name: 'Misterio' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Buscar por título, autor o ISBN')).toHaveValue('christie')
    expect(tarjetas()).toHaveLength(2)
  })

  test('si GraphQL falla, se informa y Reintentar recupera los libros', async () => {
    server.use(graphql.query('LibrosPorGenero', () => HttpResponse.json({ errors: [{ message: 'Catálogo no disponible' }] })))
    renderApp('/libros')
    expect(await screen.findByRole('alert')).toHaveTextContent('Catálogo no disponible')

    server.resetHandlers()
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument()
  })

  test('sin género elegido se muestra el primero de la API; uno que ya no existe también cae en el primero', async () => {
    const store = crearStore()
    store.dispatch(seleccionarGenero('genero-retirado'))
    renderApp('/libros', { store })
    expect(await screen.findByRole('heading', { name: 'Ficción' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Ficción/ })).toHaveAttribute('aria-pressed', 'true')
    expect(store.getState().filtros.generoSeleccionado).toBe('ficcion') // Redux queda con el género mostrado
  })

  test('si no se pueden obtener los géneros, no se consulta ningún libro', async () => {
    const peticiones = registrarPeticiones()
    server.use(http.get('/api/generos', () => HttpResponse.json({ mensaje: 'Caído' }, { status: 503 })))
    renderApp('/libros')
    expect(await screen.findByRole('alert')).toHaveTextContent('Caído')
    expect(screen.queryByText('Cargando libros...')).not.toBeInTheDocument()
    expect(peticiones.filter((p) => p.startsWith('GraphQL'))).toEqual([])
  })
})
