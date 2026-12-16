import { http, graphql, HttpResponse, delay } from 'msw'
import { graphql as ejecutarGraphQL } from 'graphql'
import { schema, resolvers } from './schema'
import { configMock } from './config'
import { resumenGeneral, resumenGeneros, resumenUsuarios } from './biblioteca'

// Permite probar errores del servicio REST agregando ?simular=404, 500 o json a la URL
async function simularRest(request) {
  await delay(configMock.retrasoMs) // Retraso para que se note el indicador de carga
  const tipo = new URL(request.url).searchParams.get('simular')
  if (tipo === '404') {
    return HttpResponse.json({ mensaje: 'El recurso solicitado no fue encontrado' }, { status: 404 })
  }
  if (tipo === '500') {
    return HttpResponse.json({ mensaje: 'Error interno del servidor' }, { status: 500 })
  }
  if (tipo === 'json') {
    // Responde 200, pero el cuerpo no es JSON válido (ej: un proxy devolvió una página HTML)
    return new HttpResponse('<html><body>Servicio en mantención</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return null
}

// Crea un handler GET de REST que responde con el resultado de "obtenerDatos"
const rest = (ruta, obtenerDatos) =>
  http.get(ruta, async ({ request }) => (await simularRest(request)) ?? HttpResponse.json(obtenerDatos()))

export const handlers = [
  // ---------- REST ----------
  rest('/api/resumen', resumenGeneral), // Cifras generales de la biblioteca
  rest('/api/generos', resumenGeneros), // Géneros con cantidad de libros y copias
  rest('/api/usuarios', resumenUsuarios), // Usuarios con cantidad de préstamos

  // ---------- GraphQL ----------
  // Todas las operaciones GraphQL llegan como POST a /graphql.
  // Se ejecutan contra el esquema de schema.js, así la respuesta trae exactamente los campos pedidos.
  graphql.operation(async ({ query, variables }) => {
    await delay(configMock.retrasoMs)
    const resultado = await ejecutarGraphQL({
      schema,
      source: query,
      rootValue: resolvers,
      variableValues: variables,
    })
    return HttpResponse.json(resultado)
  }),
]
