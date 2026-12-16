import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ApolloProvider } from '@apollo/client/react'
import { crearClienteApollo } from '../graphql/cliente'
import { Provider } from 'react-redux'
import { crearStore } from '../store'
import App from '../App'
import { server } from '../mocks/server'

// Renderiza la aplicación completa en una ruta, con los mismos proveedores que main.jsx.
// MemoryRouter reemplaza a HashRouter: las rutas viven en memoria, sin depender del navegador.
// "ruta" puede ser un arreglo para simular un historial (la última es la actual).
// Cada llamada usa un cliente Apollo nuevo (caché vacía).
// Devuelve también el store, para revisar o preparar el estado de Redux en la prueba.
export function renderApp(ruta = '/', { store = crearStore() } = {}) {
  const historial = Array.isArray(ruta) ? ruta : [ruta]
  const resultado = render(
    <MemoryRouter initialEntries={historial} initialIndex={historial.length - 1}>
      <ApolloProvider client={crearClienteApollo()}>
        <Provider store={store}>
          <App />
        </Provider>
      </ApolloProvider>
    </MemoryRouter>
  )
  return { ...resultado, store }
}

// Envuelve un componente suelto con router, Apollo y Redux
export function renderConProveedores(componente, { ruta = '/', store = crearStore() } = {}) {
  const resultado = render(
    <MemoryRouter initialEntries={[ruta]}>
      <ApolloProvider client={crearClienteApollo()}>
        <Provider store={store}>{componente}</Provider>
      </ApolloProvider>
    </MemoryRouter>
  )
  return { ...resultado, store }
}

// Registra cada petición que recibe el servidor MSW: "REST /api/generos" o "GraphQL LibrosPorGenero".
// Sirve para comprobar que la aplicación no repite consultas.
export function registrarPeticiones() {
  const peticiones = []
  server.events.on('request:start', async ({ request }) => {
    const url = new URL(request.url)
    if (url.pathname === '/graphql') {
      const cuerpo = await request.clone().json()
      peticiones.push(`GraphQL ${cuerpo.operationName}`)
    } else {
      peticiones.push(`REST ${url.pathname}${url.search}`)
    }
  })
  return peticiones
}
