// Se carga antes de cada archivo de pruebas E2E
import './commands'

// ---------- Cobertura E2E ----------
// Con "vite --mode e2e" el código de la app viene instrumentado: cada línea que se ejecuta suma
// un contador en window.__coverage__. Aquí se recogen esos contadores y se envían a la tarea
// "guardarCobertura" (cypress.config.js), que los acumula en .nyc_output. Al final, "nyc report"
// calcula el porcentaje y falla si es menor al 50% (ver .nycrc.json).

let pendientes = []

// Si la página se recarga o se abre otra (cy.reload, cy.visit a otra URL), los contadores de la
// página anterior se perderían: se copian antes de que se descargue.
Cypress.on('window:before:unload', (evento) => {
  const ventana = evento.currentTarget
  if (ventana.__coverage__ && !ventana.__coberturaEnviada) {
    pendientes.push(JSON.parse(JSON.stringify(ventana.__coverage__)))
  }
})

afterEach(() => {
  cy.window({ log: false }).then((ventana) => {
    if (ventana.__coverage__) {
      pendientes.push(ventana.__coverage__)
      ventana.__coberturaEnviada = true // Ya se envió: al descargarse no se vuelve a copiar
    }
    if (pendientes.length > 0) {
      cy.task('guardarCobertura', pendientes, { log: false })
      pendientes = []
    }
  })
})
