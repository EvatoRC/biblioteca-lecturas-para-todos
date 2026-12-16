import { respuestaGraphQL, respuestaRest } from './backendDePrueba'

// Comandos propios de Cypress

// Abre una ruta de la aplicación y espera a que esté lista.
// La app usa HashRouter, por eso la ruta va después de "#": cy.visitar('/libros') abre /#/libros.
Cypress.Commands.add('visitar', (ruta = '/') => {
  cy.visit(`/#${ruta}`)
  cy.get('[data-cy=logo]').should('be.visible')
})

// Backend de prueba: Cypress responde las APIs REST y GraphQL con los datos fijos de
// cypress/fixtures/biblioteca.json (MSW no se inicia cuando corre Cypress, ver src/arranque.jsx).
// Alias para esperar o revisar peticiones: @resumen, @generos, @usuarios y @graphql
Cypress.Commands.add('backendDePrueba', () => {
  cy.fixture('biblioteca').then((datos) => {
    for (const nombre of ['resumen', 'generos', 'usuarios']) {
      cy.intercept({ method: 'GET', pathname: `/api/${nombre}` }, (req) => {
        req.reply({ body: respuestaRest(datos, `/api/${nombre}`), delay: 300 })
      }).as(nombre)
    }

    cy.intercept({ method: 'POST', pathname: '/graphql' }, (req) => {
      const { operationName, variables } = req.body
      req.alias = operationName // Permite esperar una consulta específica: cy.wait('@LibrosPorGenero')
      req.reply({ body: { data: respuestaGraphQL(datos, operationName, variables) }, delay: 300 })
    }).as('graphql')
  })
})

// Hace que una consulta falle (para probar los mensajes de error). Se llama después de backendDePrueba:
// en Cypress, el intercept definido al final tiene prioridad.
Cypress.Commands.add('fallarRest', (nombre, statusCode = 500) => {
  cy.intercept(
    { method: 'GET', pathname: `/api/${nombre}` },
    { statusCode, body: { mensaje: 'Error interno del servidor' } }
  ).as(`${nombre}Fallido`)
})

Cypress.Commands.add('fallarGraphQL', (operacion, mensaje = 'Servicio no disponible') => {
  cy.intercept({ method: 'POST', pathname: '/graphql' }, (req) => {
    if (req.body.operationName === operacion) req.reply({ body: { errors: [{ message: mensaje }] } })
  }).as(`${operacion}Fallido`)
})
