import { screen, within } from '@testing-library/react'
import { renderApp } from '../../test/utilidades'

describe('Detalle de un libro', () => {
  test('muestra datos, copias y préstamos vigentes con usuario, fechas y estado', async () => {
    renderApp('/libros/9789561001374')
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', level: 1 })).toBeInTheDocument()
    expect(document.title).toBe('Cien años de soledad | Lecturas para Todos')
    expect(screen.getByText('Gabriel García Márquez · 1967')).toBeInTheDocument()
    expect(screen.getByText('ISBN 978-956-100137-4')).toBeInTheDocument()
    expect(screen.getByText('Sin copias disponibles')).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Préstamos vigentes (3)' })).toBeInTheDocument()
    const filas = within(screen.getAllByRole('table')[0]).getAllByRole('row').slice(1)
    expect(filas[0]).toHaveTextContent('Camila Rojas')
    expect(filas[0]).toHaveTextContent('Vencido · 9 días de atraso')
    expect(filas[2]).toHaveTextContent('Al día · quedan 6 días')
    expect(screen.getByText('Este libro aún no tiene préstamos devueltos.')).toBeInTheDocument()
  })

  test('libro con historial de devoluciones', async () => {
    renderApp('/libros/9789561026032')
    expect(await screen.findByRole('heading', { name: 'El Hobbit', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Préstamos anteriores (1)' })).toBeInTheDocument()
    expect(screen.getByText('Devuelto')).toBeInTheDocument()
  })

  test('ISBN inexistente: "No encontramos lo que buscas" sin Reintentar', async () => {
    renderApp('/libros/0000000000000')
    expect(await screen.findByRole('alert')).toHaveTextContent('No existe un libro con ese ISBN')
    expect(screen.queryByRole('button', { name: /reintentar/i })).not.toBeInTheDocument()
    expect(document.title).toBe('Libro | Lecturas para Todos')
  })
})
