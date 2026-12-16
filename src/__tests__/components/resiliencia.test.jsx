import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { arrancar } from '../../arranque'
import ErrorArranque from '../../components/ErrorArranque'
import LimiteErrores, { LimiteGeneral } from '../../components/LimiteErrores'
import Layout from '../../components/Layout'
import { renderConProveedores } from '../../test/utilidades'

// React registra en consola los errores que captura un límite de errores: se silencian en estas pruebas
beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => {
  console.error.mockRestore()
  delete window.Cypress
})

describe('arranque de la aplicación', () => {
  let contenedor
  beforeEach(() => {
    contenedor = document.createElement('div')
    document.body.appendChild(contenedor)
  })
  afterEach(() => contenedor.remove())

  test('monta la aplicación cuando el backend simulado inicia bien', async () => {
    const iniciarMock = jest.fn().mockResolvedValue()
    let resultado
    await act(async () => {
      resultado = await arrancar({ contenedor, iniciarMock, aplicacion: <p>Aplicación lista</p> })
    })
    expect(resultado).toBe('ok')
    expect(iniciarMock).toHaveBeenCalledTimes(1)
    expect(contenedor).toHaveTextContent('Aplicación lista')
  })

  test('si el primer intento falla, reintenta y monta la aplicación', async () => {
    const iniciarMock = jest.fn().mockRejectedValueOnce(new Error('aún no')).mockResolvedValueOnce()
    await act(() => arrancar({ contenedor, iniciarMock, aplicacion: <p>Aplicación lista</p> }))
    expect(iniciarMock).toHaveBeenCalledTimes(2)
    expect(contenedor).toHaveTextContent('Aplicación lista')
  })

  test('si todos los intentos fallan, muestra una pantalla de error en vez de la aplicación', async () => {
    const iniciarMock = jest.fn().mockRejectedValue(new Error('Service worker bloqueado'))
    let resultado
    await act(async () => {
      resultado = await arrancar({ contenedor, iniciarMock, aplicacion: <p>Aplicación lista</p> })
    })
    expect(resultado).toBe('error')
    expect(iniciarMock).toHaveBeenCalledTimes(2)
    expect(contenedor).not.toHaveTextContent('Aplicación lista')
    expect(contenedor).toHaveTextContent('No pudimos iniciar el servicio de datos')
    expect(contenedor).toHaveTextContent('Service worker bloqueado')
  })

  test('si el arranque se queda esperando (service worker bloqueado), se corta por tiempo y muestra el error', async () => {
    jest.useFakeTimers()
    const iniciarMock = jest.fn(() => new Promise(() => {})) // Nunca termina
    const arranque = arrancar({ contenedor, iniciarMock, aplicacion: <p>Aplicación lista</p>, tiempoLimiteMs: 5000 })

    await act(() => jest.advanceTimersByTimeAsync(10000)) // 2 intentos × 5 s
    expect(await arranque).toBe('error')
    expect(iniciarMock).toHaveBeenCalledTimes(2)
    expect(contenedor).toHaveTextContent('El servicio no respondió en 5 segundos')
    jest.useRealTimers()
  })

  test('en las pruebas E2E (Cypress) no inicia MSW: las respuestas las da Cypress', async () => {
    window.Cypress = {}
    const iniciarMock = jest.fn()
    await act(() => arrancar({ contenedor, iniciarMock, aplicacion: <p>Aplicación lista</p> }))
    expect(iniciarMock).not.toHaveBeenCalled()
    expect(contenedor).toHaveTextContent('Aplicación lista')
  })
})

describe('ErrorArranque', () => {
  test('por defecto, Reintentar recarga la página', async () => {
    // Jsdom no implementa la recarga: solo avisa en consola (silenciada en este archivo) sin fallar
    render(<ErrorArranque error={null} />)
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(screen.queryByText('Detalle técnico')).not.toBeInTheDocument()
  })

  test('explica causas posibles y permite reintentar', async () => {
    const reintentar = jest.fn()
    render(<ErrorArranque error={new Error('detalle')} onReintentar={reintentar} />)
    expect(screen.getByRole('heading', { name: 'No pudimos iniciar el servicio de datos' })).toBeInTheDocument()
    expect(screen.getByText(/modo privado/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(reintentar).toHaveBeenCalled()
  })
})

// Componente que falla al renderizar mientras "fallar.activo" sea verdadero
const fallar = { activo: true }
function VistaQueFalla() {
  if (fallar.activo) throw new Error('falla de prueba')
  return <p>Vista recuperada</p>
}

describe('LimiteErrores (Error Boundary)', () => {
  beforeEach(() => {
    fallar.activo = true
  })

  test('si una vista falla, muestra un mensaje en vez de dejar la página en blanco', () => {
    render(
      <MemoryRouter>
        <LimiteErrores>
          <VistaQueFalla />
        </LimiteErrores>
      </MemoryRouter>
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal al mostrar esta sección')
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
  })

  test('Reintentar vuelve a mostrar la vista si el problema se resolvió', async () => {
    render(
      <MemoryRouter>
        <LimiteErrores>
          <VistaQueFalla />
        </LimiteErrores>
      </MemoryRouter>
    )
    fallar.activo = false
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(screen.getByText('Vista recuperada')).toBeInTheDocument()
  })

  test('dentro del Layout, el menú sigue funcionando y al cambiar de sección el error desaparece', async () => {
    renderConProveedores(
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<VistaQueFalla />} />
          <Route path="/libros" element={<p>Lista de libros</p>} />
        </Route>
      </Routes>
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal')

    await userEvent.click(screen.getByRole('link', { name: 'Libros' }))
    await waitFor(() => expect(screen.getByText('Lista de libros')).toBeInTheDocument())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('el límite general (fuera del menú) ofrece recargar la página', async () => {
    const recargar = jest.fn()
    render(
      <LimiteGeneral general onRecargar={recargar}>
        <VistaQueFalla />
      </LimiteGeneral>
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Recarga la página para continuar')
    await userEvent.click(screen.getByRole('button', { name: /recargar la página/i }))
    expect(recargar).toHaveBeenCalled()
  })

  test('sin función propia, el límite general recarga la página del navegador', async () => {
    render(
      <LimiteGeneral general>
        <VistaQueFalla />
      </LimiteGeneral>
    )
    // Jsdom no implementa la recarga: solo avisa en consola (silenciada en este archivo) sin fallar
    await userEvent.click(screen.getByRole('button', { name: /recargar la página/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  test('el enlace "Volver al inicio" también limpia el error', async () => {
    renderConProveedores(
      <Routes>
        <Route path="/" element={<p>Inicio</p>} />
        <Route
          path="/falla"
          element={
            <LimiteErrores>
              <VistaQueFalla />
            </LimiteErrores>
          }
        />
      </Routes>,
      { ruta: '/falla' }
    )
    await userEvent.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(screen.getByText('Inicio')).toBeInTheDocument()
  })
})
