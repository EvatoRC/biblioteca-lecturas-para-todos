import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../../test/utilidades'

const nombresEnLista = () =>
  within(screen.getByRole('list')).getAllByRole('link').map((l) => l.querySelector('.truncate').textContent)

describe('Usuarios y sus préstamos', () => {
  test('lista los usuarios (REST) con sus libros prestados y vencidos, y pide elegir uno', async () => {
    renderApp('/usuarios')
    expect(screen.getByText('Selecciona un usuario para ver sus libros prestados.')).toBeInTheDocument()
    await waitFor(() => expect(nombresEnLista()).toHaveLength(12))
    const camila = screen.getByRole('link', { name: /Camila Rojas/ })
    expect(camila).toHaveTextContent('Estudiante')
    expect(camila).toHaveTextContent('3 libros')
    expect(camila).toHaveTextContent('2 vencidos')
    expect(screen.getByRole('link', { name: /Antonia Silva/ })).toHaveTextContent('1 libro')
  })

  test('al elegir un usuario muestra sus libros con título, autor, ISBN y fechas de préstamo y devolución', async () => {
    renderApp('/usuarios')
    await userEvent.click(await screen.findByRole('link', { name: /Matías Fuentes/ }))
    expect(await screen.findByRole('heading', { name: 'Matías Fuentes', level: 2 })).toBeInTheDocument()
    expect(document.title).toBe('Matías Fuentes | Lecturas para Todos')
    expect(screen.getByText('matias.fuentes@correo.cl')).toBeInTheDocument()
    expect(screen.getByText('4 libros prestados')).toBeInTheDocument()
    expect(screen.getByText('1 vencido', { selector: '[data-cy=total-vencidos]' })).toBeInTheDocument()

    const [prestados, historial] = screen.getAllByRole('table')
    const filas = within(prestados).getAllByRole('row').slice(1)
    expect(filas).toHaveLength(4)
    // Primero el que venció hace más tiempo
    expect(filas[0]).toHaveTextContent('El sabueso de los Baskerville')
    expect(filas[0]).toHaveTextContent('Arthur Conan Doyle')
    expect(filas[0]).toHaveTextContent('ISBN 978-956-103973-5')
    expect(filas[0]).toHaveTextContent(/24 nov.*2026/)
    expect(filas[0]).toHaveTextContent(/8 dic.*2026/)
    expect(filas[0]).toHaveTextContent('Vencido · 5 días de atraso')
    expect(filas[1]).toHaveTextContent('Al día · quedan 1 día')
    expect(within(historial).getAllByRole('row')).toHaveLength(3)

    // El usuario elegido queda marcado en la lista
    expect(screen.getByRole('link', { name: /Matías Fuentes/ })).toHaveAttribute('aria-current', 'page')
  })

  test('usuario sin préstamos', async () => {
    renderApp('/usuarios/U007')
    expect(await screen.findByText('No tiene libros prestados en este momento.')).toBeInTheDocument()
    expect(screen.getByText('0 libros prestados')).toBeInTheDocument()
  })

  test('usuario con un solo libro prestado y sin vencidos', async () => {
    renderApp('/usuarios/U009')
    expect(await screen.findByText('1 libro prestado')).toBeInTheDocument()
    expect(screen.queryByText(/vencido/, { selector: '[data-cy=total-vencidos]' })).not.toBeInTheDocument()
  })

  test('busca por nombre o correo y filtra los que tienen préstamos vencidos', async () => {
    renderApp('/usuarios')
    await waitFor(() => expect(nombresEnLista()).toHaveLength(12))

    await userEvent.click(screen.getByRole('checkbox', { name: 'Solo con préstamos vencidos' }))
    expect(nombresEnLista()).toHaveLength(8)
    expect(nombresEnLista()).not.toContain('Isidora Pizarro')

    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar usuario' }), 'munoz')
    expect(nombresEnLista()).toEqual(['Florencia Muñoz'])

    await userEvent.clear(screen.getByRole('searchbox', { name: 'Buscar usuario' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar usuario' }), 'nadie')
    expect(screen.getByText('Ningún usuario coincide con la búsqueda.')).toBeInTheDocument()
  })

  test('usuario inexistente: mensaje de no encontrado', async () => {
    renderApp('/usuarios/U999')
    expect(await screen.findByRole('alert')).toHaveTextContent('No existe un usuario con ese identificador')
  })

  test('desde el detalle de un usuario se llega al libro y de ahí a otro lector', async () => {
    renderApp('/usuarios/U001')
    await userEvent.click(await screen.findByRole('link', { name: 'Cien años de soledad' }))
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', level: 1 })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Diego Castillo' }))
    expect(await screen.findByRole('heading', { name: 'Diego Castillo', level: 2 })).toBeInTheDocument()
  })
})
