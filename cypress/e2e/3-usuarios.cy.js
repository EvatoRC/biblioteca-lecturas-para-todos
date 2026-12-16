// Usuarios (REST) y sus libros prestados con fechas (GraphQL)
describe('Usuarios y préstamos', () => {
  beforeEach(() => cy.backendDePrueba())

  it('lista los usuarios con la cantidad de libros prestados y vencidos', () => {
    cy.visitar('/usuarios')
    cy.wait('@usuarios')
    cy.get('[data-cy=sin-seleccion]').should('be.visible')
    cy.get('[data-cy=usuario]').should('have.length', 4)
    cy.contains('[data-cy=usuario]', 'Ana Pérez').should('contain', '2 libros').and('contain', '1 vencido')
    cy.contains('[data-cy=usuario]', 'Carla Núñez').should('contain', '0 libros')
  })

  it('al elegir un usuario muestra cada libro prestado con título, autor, ISBN y fechas', () => {
    cy.visitar('/usuarios')
    cy.contains('[data-cy=usuario]', 'Daniel Vera').click()
    cy.location('hash').should('eq', '#/usuarios/U4')
    cy.wait('@DetalleUsuario').its('request.body.variables').should('deep.equal', { id: 'U4' })

    cy.get('[data-cy=nombre-usuario]').should('have.text', 'Daniel Vera')
    cy.get('[data-cy=total-vigentes]').should('have.text', '2 libros prestados')
    cy.get('[data-cy=prestamos-vigentes] [data-cy=fila-prestamo]').as('filas').should('have.length', 2)
    cy.get('@filas')
      .first()
      .should('contain', 'El faro del sur')
      .and('contain', 'Rosa Fuentealba')
      .and('contain', 'ISBN 978-000-000001-9')
      .and('contain', '25 nov')
      .and('contain', '9 dic')
      .and('contain', 'Vencido · 4 días de atraso')
    cy.get('@filas').last().should('contain', 'Pensar la ciudad').and('contain', 'Al día · quedan 11 días')
    cy.get('[data-cy=usuario][aria-current=page]').should('contain', 'Daniel Vera') // Queda marcado en la lista
  })

  it('muestra el historial de devoluciones y permite ir al libro', () => {
    cy.visitar('/usuarios/U2')
    cy.get('[data-cy=historial] [data-cy=fila-prestamo]')
      .should('have.length', 1)
      .and('contain', 'La casa de los relojes')
      .and('contain', 'Devuelto')
    cy.contains('[data-cy=prestamos-vigentes] a', 'El faro del sur').click()
    cy.get('[data-cy=cabecera-libro]').should('contain', 'El faro del sur')
  })

  it('busca por nombre y filtra quienes tienen préstamos vencidos', () => {
    cy.visitar('/usuarios')
    cy.get('[data-cy=solo-vencidos]').check()
    cy.get('[data-cy=usuario]').should('have.length', 2)
    cy.get('[data-cy=buscar-usuario]').type('vera')
    cy.get('[data-cy=usuario]').should('have.length', 1).and('contain', 'Daniel Vera')
    cy.get('[data-cy=buscar-usuario]').clear().type('zzz')
    cy.get('[data-cy=sin-usuarios]').should('be.visible')
  })

  it('un usuario inexistente muestra "No encontramos lo que buscas"', () => {
    cy.visitar('/usuarios/U99')
    cy.get('[data-cy=mensaje-error]').should('contain', 'No existe un usuario con ese identificador')
    cy.get('[data-cy=reintentar]').should('not.exist')
  })

  it('en celular la lista y el detalle se muestran por separado', () => {
    cy.viewport('iphone-x')
    cy.visitar('/usuarios')
    cy.contains('[data-cy=usuario]', 'Ana Pérez').click()
    cy.get('[data-cy=panel-usuarios]').should('not.be.visible')
    cy.get('[data-cy=nombre-usuario]').should('be.visible')
    cy.get('[data-cy=volver-usuarios]').click()
    cy.get('[data-cy=panel-usuarios]').should('be.visible')
  })
})
