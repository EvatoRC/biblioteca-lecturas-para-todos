import { act, renderHook, waitFor } from '@testing-library/react'
import { ApolloProvider } from '@apollo/client/react'
import { graphql, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { crearClienteApollo } from '../../graphql/cliente'
import { DETALLE_USUARIO } from '../../graphql/consultas'
import { useConsultaVigente } from '../../hooks/useConsultaVigente'
import { registrarPeticiones } from '../../test/utilidades'

// Usa el hook con un cliente Apollo nuevo (caché vacía)
function usarDetalle(id = 'U002') {
  const cliente = crearClienteApollo()
  const envoltorio = ({ children }) => <ApolloProvider client={cliente}>{children}</ApolloProvider>
  return renderHook(() => useConsultaVigente(DETALLE_USUARIO, { variables: { id }, extraer: (data) => data.usuario }), {
    wrapper: envoltorio,
  })
}

const servicioCaido = () =>
  server.use(graphql.query('DetalleUsuario', () => HttpResponse.json({ errors: [{ message: 'Servicio caído' }] })))

describe('hooks/useConsultaVigente (GraphQL con la misma forma que useApi)', () => {
  afterEach(() => jest.useRealTimers())

  test('parte cargando y entrega el objeto extraído con su fecha', async () => {
    const { result } = usarDetalle()
    expect(result.current).toMatchObject({ cargando: true, datos: undefined, error: null })
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.datos.nombre).toBe('Matías Fuentes')
    expect(result.current.fecha).toEqual(expect.any(Number))
    expect(result.current.origen).toBe('api')
  })

  test('si no existe, entrega null (la vista decide mostrar "no encontrado")', async () => {
    const { result } = usarDetalle('U999')
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.datos).toBeNull()
    expect(result.current.fecha).toBeNull()
  })

  test('traduce el error de Apollo y Reintentar recupera los datos', async () => {
    servicioCaido()
    const { result } = usarDetalle()
    await waitFor(() => expect(result.current.error).toEqual({ tipo: 'servidor', message: 'Servicio caído' }))

    server.resetHandlers()
    await act(() => result.current.reintentar())
    await waitFor(() => expect(result.current.datos?.nombre).toBe('Matías Fuentes'))
    expect(result.current.error).toBeNull()
  })

  test('con la vista abierta, vuelve a consultar al cumplir 5 minutos', async () => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] })
    const peticiones = registrarPeticiones()
    const { result } = usarDetalle()
    await waitFor(() => expect(result.current.datos).toBeTruthy())

    await act(() => jest.advanceTimersByTimeAsync(4 * 60 * 1000))
    expect(peticiones).toEqual(['GraphQL DetalleUsuario'])

    await act(() => jest.advanceTimersByTimeAsync(60 * 1000))
    await waitFor(() => expect(peticiones).toHaveLength(2))
    await waitFor(() => expect(result.current.actualizando).toBe(false))
    expect(result.current.datos.nombre).toBe('Matías Fuentes')
  })

  test('si la revalidación automática falla, conserva los datos y muestra el error', async () => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] })
    const { result } = usarDetalle()
    await waitFor(() => expect(result.current.datos).toBeTruthy())

    servicioCaido()
    await act(() => jest.advanceTimersByTimeAsync(5 * 60 * 1000))
    await waitFor(() => expect(result.current.error?.message).toBe('Servicio caído'))
  })
})
