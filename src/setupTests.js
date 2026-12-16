import '@testing-library/jest-dom'
import { cleanup, waitFor } from '@testing-library/react'
import { server } from './mocks/server'
import { configMock } from './mocks/config'
import { hayPeticionesEnCurso, vaciarCache } from './services/api'

// Sin retraso artificial en el mock: las pruebas no necesitan ver el indicador de carga
configMock.retrasoMs = 0

// "Hoy" fijo para el backend simulado (la misma fecha en que están escritos los datos): los días de
// atraso y las fechas mostradas no cambian según el día en que se ejecuten las pruebas
configMock.hoy = () => new Date('2026-12-13T12:00:00')

// Jsdom no implementa scrollTo (lo usa VolverArriba al cambiar de ruta)
window.scrollTo = jest.fn()

const fetchOriginal = globalThis.fetch

beforeAll(() => {
  // Cualquier petición que no tenga handler hace fallar la prueba
  server.listen({ onUnhandledRequest: 'error' })

  // En el navegador, fetch('/api/generos') se resuelve contra la página actual.
  // El fetch de Node no acepta rutas relativas, así que se completan con location (http://localhost/).
  const fetchInterceptado = globalThis.fetch
  globalThis.fetch = (recurso, opciones) =>
    fetchInterceptado(typeof recurso === 'string' ? new URL(recurso, window.location.href).href : recurso, opciones)
})

afterEach(async () => {
  // Si una prueba terminó sin esperar su petición REST, la respuesta llegaría durante la prueba
  // siguiente y cambiaría lo que esta ve. Se espera a que termine antes de limpiar.
  await waitFor(() => expect(hayPeticionesEnCurso()).toBe(false))
  cleanup()
  server.resetHandlers() // Quita los handlers agregados con server.use() en una prueba
  server.events.removeAllListeners() // Quita los contadores de peticiones
  vaciarCache() // Caché REST vacía
  localStorage.clear() // Preferencias y respaldos
  document.documentElement.classList.remove('dark')
  window.location.hash = ''
})

afterAll(() => {
  server.close()
  globalThis.fetch = fetchOriginal
})
