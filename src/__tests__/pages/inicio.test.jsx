import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { renderApp } from '../../test/utilidades'

describe('Inicio', () => {
  test('muestra el resumen de la biblioteca y los géneros, obtenidos por REST', async () => {
    renderApp('/')
    expect(screen.getByRole('heading', { name: 'Biblioteca comunitaria Lecturas para Todos' })).toBeInTheDocument()
    expect(screen.getByText('Cargando resumen...')).toBeInTheDocument()
    expect(document.title).toBe('Lecturas para Todos')

    const titulos = await screen.findByText('Títulos')
    expect(titulos.parentElement).toHaveTextContent('40Títulos116 copias en total')
    expect(screen.getByText('Préstamos vencidos').parentElement).toHaveTextContent('10')
    expect(screen.getByText('Copias disponibles').parentElement).toHaveTextContent('90')

    const generos = await screen.findAllByRole('link', { name: /títulos ·/ })
    expect(generos).toHaveLength(7)
    expect(generos[0]).toHaveTextContent('Ficción12 títulos · 29 copias disponibles')
  })

  test('elegir un género en la portada abre Libros con ese género seleccionado (Redux)', async () => {
    const { store } = renderApp('/')
    await userEvent.click(await screen.findByRole('link', { name: /Misterio/ }))
    expect(store.getState().filtros.generoSeleccionado).toBe('misterio')
    expect(await screen.findByRole('heading', { name: 'Misterio' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Misterio/ })).toHaveAttribute('aria-pressed', 'true')
  })

  test('si falla el resumen, el error queda en su sección y los géneros se muestran igual', async () => {
    server.use(http.get('/api/resumen', () => HttpResponse.json({ mensaje: 'Servicio caído' }, { status: 503 })))
    renderApp('/')
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Servicio caído')
    expect(within(alerta).queryByRole('link')).not.toBeInTheDocument() // Error compacto: ya estás en el inicio
    expect(await screen.findAllByRole('link', { name: /títulos ·/ })).toHaveLength(7)

    server.resetHandlers()
    await userEvent.click(within(alerta).getByRole('button', { name: /reintentar/i }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByText('Títulos')).toBeInTheDocument()
  })
})
