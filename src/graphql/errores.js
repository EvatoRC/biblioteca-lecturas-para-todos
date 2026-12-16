import { CombinedGraphQLErrors, ServerError, ServerParseError } from '@apollo/client'

// Convierte un error de Apollo al mismo formato que usa MensajeError para los errores REST
export function errorGraphQL(error) {
  if (CombinedGraphQLErrors.is(error)) {
    // El servidor respondió, pero la consulta trajo errores (ej: el servicio de detalle no está disponible)
    return { tipo: 'servidor', message: error.errors[0].message }
  }
  if (ServerParseError.is(error)) {
    // Hubo respuesta (hay conexión), pero el cuerpo no es JSON válido
    return {
      tipo: 'formato',
      message: 'El servidor GraphQL respondió, pero los datos llegaron en un formato que no se pudo leer',
      status: error.statusCode,
    }
  }
  if (ServerError.is(error)) {
    return { tipo: 'servidor', message: 'El servidor GraphQL respondió con un error', status: error.statusCode }
  }
  return { tipo: 'red', message: 'No se pudo conectar con el servidor GraphQL' }
}
