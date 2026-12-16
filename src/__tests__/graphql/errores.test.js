import { graphql, http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { crearClienteApollo } from '../../graphql/cliente'
import { LIBROS_POR_GENERO } from '../../graphql/consultas'
import { errorGraphQL } from '../../graphql/errores'

// Hace la consulta real con Apollo contra el mock y devuelve el error que entrega Apollo
async function errorDeConsulta(genero = 'ficcion') {
  try {
    await crearClienteApollo().query({ query: LIBROS_POR_GENERO, variables: { genero } })
  } catch (error) {
    return error
  }
  throw new Error('La consulta debía fallar')
}

describe('graphql/errores (traducción de errores de Apollo)', () => {
  test('error dentro de la respuesta GraphQL: tipo "servidor" con el mensaje del servidor', async () => {
    const error = await errorDeConsulta('terror')
    expect(errorGraphQL(error)).toEqual({ tipo: 'servidor', message: 'El género "terror" no existe' })
  })

  test('respuesta que no es JSON: tipo "formato" (hubo conexión)', async () => {
    server.use(
      graphql.operation(
        () => new HttpResponse('<html>caído</html>', { headers: { 'Content-Type': 'application/json' } })
      )
    )
    expect(errorGraphQL(await errorDeConsulta())).toMatchObject({ tipo: 'formato', status: 200 })
  })

  test('respuesta HTTP 500 sin cuerpo GraphQL: tipo "servidor" con el código', async () => {
    server.use(http.post('/graphql', () => new HttpResponse('Error', { status: 500 })))
    expect(errorGraphQL(await errorDeConsulta())).toMatchObject({ tipo: 'servidor', status: 500 })
  })

  test('sin conexión: tipo "red"', async () => {
    server.use(http.post('/graphql', () => HttpResponse.error()))
    expect(errorGraphQL(await errorDeConsulta())).toEqual({
      tipo: 'red',
      message: 'No se pudo conectar con el servidor GraphQL',
    })
  })
})
