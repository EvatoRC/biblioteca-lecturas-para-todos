// Portada: resumen y géneros vía REST, y paso a Libros con el género elegido
describe('Inicio', () => {
  beforeEach(() => cy.backendDePrueba())

  it('muestra las cifras de la biblioteca y los géneros que entrega la API REST', () => {
    cy.visitar('/')
    cy.contains('Cargando resumen...').should('be.visible') // Indicador mientras responde la API
    cy.wait(['@resumen', '@generos'])

    cy.get('[data-cy=cifra-libros]').should('contain', '16').and('contain', '43 copias en total')
    cy.get('[data-cy=cifra-disponibles]').should('contain', '38').and('contain', '5 prestadas ahora')
    cy.get('[data-cy=cifra-usuarios]').should('contain', '4')
    cy.get('[data-cy=cifra-vencidos]').should('contain', '2')

    cy.get('[data-cy=tarjeta-genero]').should('have.length', 3)
    cy.get('[data-cy=tarjeta-genero]').first().should('contain', 'Novela').and('contain', '12 títulos')
    cy.title().should('eq', 'Lecturas para Todos')
  })

  it('al elegir un género abre Libros con ese género ya seleccionado', () => {
    cy.visitar('/')
    cy.contains('[data-cy=tarjeta-genero]', 'Cuento').click()

    cy.location('hash').should('eq', '#/libros')
    cy.wait('@LibrosPorGenero').its('request.body.variables').should('deep.equal', { genero: 'cuento' })
    cy.get('[data-cy=genero-cuento]').should('have.attr', 'aria-pressed', 'true')
    cy.get('[data-cy=titulo-genero]').should('have.text', 'Cuento')
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 3)
  })

  it('si falla el resumen, avisa en esa sección y Reintentar lo recupera', () => {
    cy.fallarRest('resumen')
    cy.visitar('/')
    cy.wait('@resumenFallido')
    cy.get('[data-cy=mensaje-error]').should('contain', 'El servicio tuvo un problema').and('contain', 'Código 500')
    cy.get('[data-cy=tarjeta-genero]').should('have.length', 3) // El resto de la portada funciona

    cy.backendDePrueba() // El servicio vuelve a responder
    cy.get('[data-cy=reintentar]').click()
    cy.wait('@resumen')
    cy.get('[data-cy=mensaje-error]').should('not.exist')
    cy.get('[data-cy=cifra-libros]').should('contain', '16')
  })
})
