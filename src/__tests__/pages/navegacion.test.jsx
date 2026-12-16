import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../../test/utilidades'

describe('Navegación y Layout', () => {
  test('el menú lleva a cada sección y marca la activa', async () => {
    renderApp('/')
    const menu = screen.getByRole('navigation', { name: 'Navegación principal' })
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(screen.getByRole('link', { name: 'Libros' }))
    expect(screen.getByRole('heading', { name: 'Libros por género' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Libros' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(screen.getByRole('link', { name: 'Usuarios' }))
    expect(screen.getByRole('heading', { name: 'Usuarios y préstamos' })).toBeInTheDocument()
    expect(menu).toBeInTheDocument()
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0) // Cada vista parte desde arriba
  })

  test('una ruta inexistente muestra la página 404 con el menú disponible', async () => {
    renderApp('/no-existe')
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument()
    expect(document.title).toBe('Página no encontrada | Lecturas para Todos')
    await userEvent.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(screen.getByRole('heading', { name: 'Biblioteca comunitaria Lecturas para Todos' })).toBeInTheDocument()
  })

  test('el botón de tema cambia a oscuro y vuelve a claro (clase "dark" de Tailwind en <html>)', async () => {
    const { store } = renderApp('/')
    expect(document.documentElement).not.toHaveClass('dark')

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar a tema oscuro' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(store.getState().preferencias.tema).toBe('oscuro')

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar a tema claro' }))
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
