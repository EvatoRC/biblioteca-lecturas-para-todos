import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'

// Crea un cliente Apollo: todas las consultas GraphQL van por POST a /graphql (lo responde el mock de MSW).
// InMemoryCache guarda cada objeto por su identificador (ej: Usuario:U001), así una misma consulta no
// se repite al volver a una vista y un libro consultado en dos vistas se guarda una sola vez.
// Es una función para que cada prueba pueda usar un cliente nuevo, con la caché vacía.
export function crearClienteApollo() {
  return new ApolloClient({
    link: new HttpLink({
      uri: '/graphql',
      // Usa el fetch global vigente al momento de cada consulta (en las pruebas lo intercepta MSW)
      fetch: (...args) => fetch(...args),
    }),
    cache: new InMemoryCache({
      typePolicies: {
        // Un libro se identifica por su ISBN (no tiene campo "id")
        Libro: {
          keyFields: ['isbn'],
          // Las copias no tienen id propio: al llegar datos nuevos se combinan con los anteriores
          fields: { copias: { merge: true } },
        },
      },
    }),
  })
}

// Cliente que usa la aplicación
export const clienteApollo = crearClienteApollo()
