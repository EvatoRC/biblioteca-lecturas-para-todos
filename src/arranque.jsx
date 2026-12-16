import { createRoot } from 'react-dom/client'
import ErrorArranque from './components/ErrorArranque'

// Monta la aplicación solo cuando el backend simulado (MSW) está listo.
//  - Si MSW falla, se reintenta (a veces el service worker no queda activo al primer intento).
//  - Cada intento tiene un tiempo límite: si el navegador bloquea el service worker, el arranque
//    puede quedarse esperando para siempre sin fallar, y la página quedaría en blanco.
//  - Si sigue fallando, se muestra una pantalla de error con Reintentar, en vez de montar
//    una aplicación sin backend que solo mostraría errores poco claros.
//  - En las pruebas E2E (Cypress) no se inicia MSW: ahí las respuestas las da Cypress con
//    cy.intercept y datos fijos (cypress/fixtures), independientes del mock de la aplicación.
// Rechaza la promesa si no termina dentro del tiempo límite
function conTiempoLimite(promesa, ms) {
  let temporizador
  const limite = new Promise((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error(`El servicio no respondió en ${ms / 1000} segundos`)), ms)
  })
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador))
}

export async function arrancar({ contenedor, iniciarMock, aplicacion, intentos = 2, tiempoLimiteMs = 5000 }) {
  const raiz = createRoot(contenedor)

  if (!window.Cypress) {
    let ultimoError = null
    for (let intento = 1; intento <= intentos; intento++) {
      try {
        await conTiempoLimite(iniciarMock(), tiempoLimiteMs)
        ultimoError = null
        break
      } catch (error) {
        ultimoError = error
      }
    }
    if (ultimoError) {
      console.error('No se pudo iniciar el mock de la API:', ultimoError)
      raiz.render(<ErrorArranque error={ultimoError} />)
      return 'error'
    }
  }

  raiz.render(aplicacion)
  return 'ok'
}
