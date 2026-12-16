// Navegación con React Router, página 404 y tema claro/oscuro guardado con Redux
describe('Navegación y preferencias', () => {
  beforeEach(() => cy.backendDePrueba())

  it('el menú lleva a cada sección y marca la activa', () => {
    cy.visitar('/')
    cy.get('[data-cy=menu]').contains('Libros').click()
    cy.location('hash').should('eq', '#/libros')
    cy.get('[data-cy=menu]').contains('Libros').should('have.attr', 'aria-current', 'page')
    cy.get('[data-cy=menu]').contains('Usuarios').click()
    cy.contains('h1', 'Usuarios y préstamos').should('be.visible')
    cy.get('[data-cy=logo]').click()
    cy.location('hash').should('eq', '#/')
  })

  it('una ruta inexistente muestra la página 404', () => {
    cy.visitar('/no-existe')
    cy.get('[data-cy=no-encontrada]').should('contain', '404')
    cy.contains('a', 'Volver al inicio').click()
    cy.location('hash').should('eq', '#/')
  })

  it('el tema oscuro se activa y se mantiene al recargar la página', () => {
    cy.visitar('/')
    cy.get('html').should('not.have.class', 'dark')
    cy.get('[data-cy=cambiar-tema]').click()
    cy.get('html').should('have.class', 'dark')

    cy.reload()
    cy.get('html').should('have.class', 'dark')
    cy.get('[data-cy=cambiar-tema]').should('have.attr', 'aria-label', 'Cambiar a tema claro').click()
    cy.get('html').should('not.have.class', 'dark')
  })

  it('en celular el menú sigue visible y usable', () => {
    cy.viewport('iphone-x')
    cy.visitar('/')
    cy.get('[data-cy=menu]').should('be.visible').contains('Libros').click()
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 10)
  })
})
