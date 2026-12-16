import { StrictMode } from 'react'
import { HashRouter } from 'react-router'
import { ApolloProvider } from '@apollo/client/react'
import { clienteApollo } from './graphql/cliente'
import { Provider } from 'react-redux'
import { crearStore } from './store'
import App from './App'
import { arrancar } from './arranque'
import './index.css'

// Punto de entrada: solo conecta las piezas. La lógica de arranque (reintentos y pantalla
// de error) está en arranque.jsx, que sí tiene pruebas unitarias.

// Inicia el backend simulado (REST + GraphQL) en el navegador.
// Queda activo también en el build: el sitio publicado en GitHub Pages no tiene backend real.
async function iniciarMock() {
  const { worker } = await import('./mocks/browser')

  // Solo en desarrollo: permite cambiar respuestas del mock desde la consola del navegador
  if (import.meta.env.DEV) {
    const msw = await import('msw')
    window.msw = { worker, http: msw.http, graphql: msw.graphql, HttpResponse: msw.HttpResponse }
  }

  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledRequest: 'bypass',
  })

  // El método worker.start() puede terminar "bien" aunque el navegador haya bloqueado el service worker
  // (o tras una recarga forzada con Ctrl+Shift+R). Se confirma que de verdad controla la página.
  if (!navigator.serviceWorker?.controller) {
    throw new Error('El service worker no quedó activo en esta página')
  }
}

arrancar({
  contenedor: document.getElementById('root'),
  iniciarMock,
  aplicacion: (
    <StrictMode>
      {/* HashRouter: en GitHub Pages las rutas no dan 404 al recargar la página */}
      <HashRouter>
        <ApolloProvider client={clienteApollo}>
          {/* Redux: estado de la interfaz (género elegido, búsquedas, tema) */}
          <Provider store={crearStore()}>
            <App />
          </Provider>
        </ApolloProvider>
      </HashRouter>
    </StrictMode>
  ),
})
