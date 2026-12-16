import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { useApi } from '../../hooks/useApi'
import { urls } from '../../services/api'
import { registrarPeticiones } from '../../test/utilidades'

const CINCO_MINUTOS = 5 * 60 * 1000

describe('hooks/useApi (estados de datos, carga y error)', () => {
  afterEach(() => jest.useRealTimers())

  test('parte cargando y luego entrega los datos con su fecha', async () => {
    const { result } = renderHook(() => useApi(urls.usuarios()))
    expect(result.current).toMatchObject({ cargando: true, datos: null, error: null })

    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.datos).toHaveLength(12)
    expect(result.current.origen).toBe('api')
    expect(result.current.actualizando).toBe(false)
    expect(result.current.fecha).toEqual(expect.any(Number))
  })

  test('con error y sin datos: deja de cargar y entrega el error', async () => {
    const { result } = renderHook(() => useApi(urls.usuarios('404')))
    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.cargando).toBe(false)
    expect(result.current.datos).toBeNull()
    expect(result.current.error.tipo).toBe('no-encontrado')
  })

  test('dos componentes con la misma URL comparten una sola petición', async () => {
    const peticiones = registrarPeticiones()
    const primero = renderHook(() => useApi(urls.usuarios()))
    const segundo = renderHook(() => useApi(urls.usuarios()))
    await waitFor(() => expect(segundo.result.current.datos).toHaveLength(12))
    expect(primero.result.current.datos).toBe(segundo.result.current.datos)
    expect(peticiones).toEqual(['REST /api/usuarios'])
  })

  test('si los datos siguen frescos, al volver a la vista no se repite la petición', async () => {
    const peticiones = registrarPeticiones()
    const primera = renderHook(() => useApi(urls.usuarios()))
    await waitFor(() => expect(primera.result.current.datos).not.toBeNull())
    primera.unmount()

    const segunda = renderHook(() => useApi(urls.usuarios()))
    expect(segunda.result.current.cargando).toBe(false) // Se muestran al instante desde la caché
    expect(peticiones).toHaveLength(1)
  })

  test('reintentar hace una petición nueva y recupera después de un error', async () => {
    server.use(http.get('/api/usuarios', () => HttpResponse.json({ mensaje: 'Caído' }, { status: 503 })))
    const { result } = renderHook(() => useApi(urls.usuarios()))
    await waitFor(() => expect(result.current.error?.tipo).toBe('servidor'))

    server.resetHandlers() // El servicio vuelve a estar disponible
    act(() => result.current.reintentar())
    expect(result.current.cargando).toBe(true)
    await waitFor(() => expect(result.current.datos).toHaveLength(12))
    expect(result.current.error).toBeNull()
  })

  test('si la vista sigue abierta, revalida al cumplir 5 minutos mostrando los datos anteriores', async () => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] })
    const peticiones = registrarPeticiones()
    const { result } = renderHook(() => useApi(urls.usuarios()))
    await waitFor(() => expect(result.current.datos).not.toBeNull())
    const fechaInicial = result.current.fecha

    // A los 4 minutos no pasa nada
    await act(() => jest.advanceTimersByTimeAsync(4 * 60 * 1000))
    expect(peticiones).toHaveLength(1)

    // Al cumplir 5 minutos empieza la revalidación: los datos anteriores siguen visibles
    await act(() => jest.advanceTimersByTimeAsync(60 * 1000))
    await waitFor(() => expect(peticiones).toHaveLength(2))
    await waitFor(() => expect(result.current.fecha).toBeGreaterThan(fechaInicial))
    expect(result.current.datos).toHaveLength(12)
  })

  test('si la revalidación falla, conserva los datos y no reintenta sola', async () => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] })
    const peticiones = registrarPeticiones()
    const { result } = renderHook(() => useApi(urls.usuarios()))
    await waitFor(() => expect(result.current.datos).not.toBeNull())
    const { datos, fecha } = result.current

    server.use(http.get('/api/usuarios', () => HttpResponse.json({ mensaje: 'Caído' }, { status: 503 })))
    await act(() => jest.advanceTimersByTimeAsync(CINCO_MINUTOS))
    await waitFor(() => expect(result.current.error?.tipo).toBe('servidor'))
    expect(result.current.datos).toBe(datos)
    expect(result.current.fecha).toBe(fecha)

    // Pasan 10 minutos más con el error: no hay peticiones automáticas
    await act(() => jest.advanceTimersByTimeAsync(2 * CINCO_MINUTOS))
    expect(peticiones).toHaveLength(2)
  })
})
