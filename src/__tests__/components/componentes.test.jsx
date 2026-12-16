import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Cargando from '../../components/Cargando'
import MensajeError from '../../components/MensajeError'
import AvisoDatos from '../../components/AvisoDatos'
import EstadoPrestamo from '../../components/EstadoPrestamo'
import BarraCopias from '../../components/BarraCopias'
import TarjetaLibro from '../../components/TarjetaLibro'
import TablaPrestamos from '../../components/TablaPrestamos'
import Cifra from '../../components/Cifra'

const conRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('EstadoPrestamo', () => {
  test.each([
    ['activo', 5, 'Al día · quedan 5 días'],
    ['vencido', -3, 'Vencido · 3 días de atraso'],
    ['devuelto', null, 'Devuelto'],
    ['desconocido', 0, 'Al día · vence hoy'],
  ])('estado "%s" con %s días → "%s"', (estado, dias, texto) => {
    render(<EstadoPrestamo estado={estado} diasRestantes={dias} />)
    expect(screen.getByText(texto)).toBeInTheDocument()
  })
})

describe('BarraCopias', () => {
  test('muestra prestadas, disponibles y el total, y la barra informa a lectores de pantalla', () => {
    render(<BarraCopias copias={{ totales: 4, prestadas: 1, disponibles: 3 }} />)
    expect(screen.getByText('1 prestada')).toBeInTheDocument()
    expect(screen.getByText('3 disponibles')).toBeInTheDocument()
    expect(screen.getByText('4 copias en total')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: '1 de 4 copias prestadas' })).toHaveAttribute('aria-valuenow', '1')
  })

  test('sin copias disponibles lo dice claramente', () => {
    render(<BarraCopias copias={{ totales: 2, prestadas: 2, disponibles: 0 }} />)
    expect(screen.getByText('2 prestadas')).toBeInTheDocument()
    expect(screen.getByText('Sin copias disponibles')).toBeInTheDocument()
  })

  test('con 0 copias totales no divide por cero', () => {
    render(<BarraCopias copias={{ totales: 0, prestadas: 0, disponibles: 0 }} />)
    expect(screen.getByText('0 prestadas')).toBeInTheDocument()
  })
})

describe('TarjetaLibro', () => {
  const libro = {
    isbn: '9789561001374',
    titulo: 'Cien años de soledad',
    autor: 'Gabriel García Márquez',
    anio: 1967,
    copias: { totales: 3, prestadas: 2, disponibles: 1 },
    prestamosVigentes: [
      { id: 'P1', estado: 'vencido', usuario: { id: 'U001', nombre: 'Camila Rojas' } },
      { id: 'P2', estado: 'activo', usuario: { id: 'U012', nombre: 'Diego Castillo' } },
    ],
  }

  test('muestra título, autor, ISBN, copias y enlaza al detalle y a quienes lo tienen', () => {
    conRouter(<TarjetaLibro libro={libro} />)
    expect(screen.getByRole('link', { name: 'Cien años de soledad' })).toHaveAttribute('href', '/libros/9789561001374')
    expect(screen.getByText('Gabriel García Márquez · 1967')).toBeInTheDocument()
    expect(screen.getByText('ISBN 978-956-100137-4')).toBeInTheDocument()
    expect(screen.getByText('1 disponible')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Camila Rojas/ })).toHaveAttribute('href', '/usuarios/U001')
    expect(screen.getByRole('link', { name: /Camila Rojas/ })).toHaveAttribute('title', 'Préstamo vencido')
    expect(screen.getByRole('link', { name: 'Diego Castillo' })).toHaveAttribute('title', 'Préstamo al día')
  })

  test('si nadie lo tiene prestado, lo indica', () => {
    conRouter(<TarjetaLibro libro={{ ...libro, prestamosVigentes: [] }} />)
    expect(screen.getByText('Nadie por ahora.')).toBeInTheDocument()
  })
})

describe('TablaPrestamos', () => {
  const prestamo = {
    id: 'P1',
    fechaPrestamo: '2026-11-20',
    fechaDevolucionPrevista: '2026-12-04',
    fechaDevuelto: null,
    estado: 'vencido',
    diasRestantes: -9,
    libro: { isbn: '9789561001374', titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez' },
    usuario: { id: 'U001', nombre: 'Camila Rojas' },
  }

  test('vista por libro: título, autor, ISBN, fechas y estado', () => {
    conRouter(<TablaPrestamos prestamos={[prestamo]} ver="libro" />)
    expect(screen.getByRole('columnheader', { name: 'Libro' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cien años de soledad' })).toHaveAttribute('href', '/libros/9789561001374')
    expect(screen.getByText('ISBN 978-956-100137-4')).toBeInTheDocument()
    expect(screen.getByText(/20 nov/)).toBeInTheDocument()
    expect(screen.getByText(/4 dic/)).toBeInTheDocument()
    expect(screen.getByText('fecha límite')).toBeInTheDocument()
    expect(screen.getByText('Vencido · 9 días de atraso')).toBeInTheDocument()
  })

  test('vista por usuario y préstamo devuelto', () => {
    conRouter(<TablaPrestamos prestamos={[{ ...prestamo, fechaDevuelto: '2026-12-01', estado: 'devuelto', diasRestantes: null }]} ver="usuario" />)
    expect(screen.getByRole('columnheader', { name: 'Usuario' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Camila Rojas' })).toHaveAttribute('href', '/usuarios/U001')
    expect(screen.getByText('devuelto')).toBeInTheDocument()
    expect(screen.getByText('Devuelto')).toBeInTheDocument()
  })

  test('sin préstamos muestra el texto indicado', () => {
    conRouter(<TablaPrestamos prestamos={[]} ver="libro" vacio="Nada por aquí." />)
    expect(screen.getByText('Nada por aquí.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})

describe('Cifra y Cargando', () => {
  test('Cifra muestra valor, etiqueta y detalle', () => {
    render(<Cifra valor={10} etiqueta="Préstamos vencidos" detalle="pasaron su fecha" alerta />)
    expect(screen.getByText('10')).toHaveClass('text-rose-700')
    expect(screen.getByText('pasaron su fecha')).toBeInTheDocument()
  })

  test('Cargando muestra el mensaje y las tarjetas de relleno pedidas', () => {
    const { container } = render(<Cargando mensaje="Cargando libros..." tarjetas={2} />)
    expect(screen.getByText('Cargando libros...')).toBeInTheDocument()
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(2)
  })
})

describe('MensajeError', () => {
  test('error del servidor: título, detalle, código, Reintentar y Volver al inicio', async () => {
    const reintentar = jest.fn()
    conRouter(<MensajeError error={{ tipo: 'servidor', message: 'Error interno', status: 500 }} onReintentar={reintentar} />)
    expect(screen.getByRole('heading')).toHaveTextContent('El servicio tuvo un problema')
    expect(screen.getByText('Código 500')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(reintentar).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
  })

  test('404: no ofrece Reintentar porque repetir la petición no cambia nada; compacto no ofrece volver', () => {
    conRouter(<MensajeError error={{ tipo: 'no-encontrado', message: 'No existe' }} onReintentar={jest.fn()} compacto />)
    expect(screen.getByRole('heading')).toHaveTextContent('No encontramos lo que buscas')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  test.each([
    ['formato', 'No pudimos leer la respuesta del servidor'],
    ['timeout', 'La respuesta está tardando demasiado'],
    ['red', 'Sin conexión con el servidor'],
    ['solicitud', 'La solicitud no es válida'],
    ['otro', 'El servicio tuvo un problema'],
  ])('tipo "%s" muestra "%s"', (tipo, titulo) => {
    conRouter(<MensajeError error={{ tipo, message: 'detalle' }} />)
    expect(screen.getByRole('heading')).toHaveTextContent(titulo)
  })
})

describe('AvisoDatos', () => {
  const hoy1520 = new Date().setHours(15, 20, 0, 0)

  test('sin fecha no muestra nada', () => {
    const { container } = render(<AvisoDatos fecha={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('datos al día: hora y opción de actualizar', async () => {
    const actualizar = jest.fn()
    render(<AvisoDatos fecha={hoy1520} onReintentar={actualizar} />)
    expect(screen.getByRole('status')).toHaveTextContent('Actualizado hoy a las 15:20')
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar ahora' }))
    expect(actualizar).toHaveBeenCalled()
  })

  test('mientras revalida muestra "Actualizando..."', () => {
    render(<AvisoDatos fecha={hoy1520} actualizando que="los libros" />)
    expect(screen.getByRole('status')).toHaveTextContent('Actualizando los libros...')
  })

  test('si falló: motivo, fecha de lo que se ve y Reintentar; distingue el respaldo', () => {
    const { rerender } = render(<AvisoDatos fecha={hoy1520} error={{ message: 'Caído' }} origen="api" que="los usuarios" />)
    expect(screen.getByRole('status')).toHaveTextContent('No pudimos actualizar los usuarios (Caído)')
    expect(screen.getByRole('status')).toHaveTextContent('la última consulta exitosa, de hoy a las 15:20')
    expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument()

    rerender(<AvisoDatos fecha={hoy1520} error={{ message: 'Caído' }} origen="respaldo" />)
    expect(screen.getByRole('status')).toHaveTextContent('la última copia guardada')
  })
})
