// Libros por género (GraphQL): máximo 10 por género, copias prestadas/disponibles y quién los tiene
describe('Libros por género', () => {
  beforeEach(() => {
    cy.backendDePrueba()
    cy.visitar('/libros')
    cy.wait('@LibrosPorGenero')
  })

  it('muestra como máximo 10 libros del género con su ISBN, copias y usuarios con préstamo', () => {
    // Sin un género elegido antes, se muestra el primero que entrega la API REST
    cy.get('[data-cy=genero-novela]').should('have.attr', 'aria-pressed', 'true')
    cy.get('[data-cy=conteo-libros]').should('contain', 'Mostrando 10 de 12 libros')
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 10)

    cy.contains('[data-cy=tarjeta-libro]', 'El faro del sur').within(() => {
      cy.get('[data-cy=isbn]').should('have.text', 'ISBN 978-000-000001-9')
      cy.get('[data-cy=copias-prestadas]').should('have.text', '3 prestadas')
      cy.get('[data-cy=copias-disponibles]').should('have.text', 'Sin copias disponibles')
      cy.get('[data-cy=lectores] a').should('have.length', 3).first().should('contain', 'Ana Pérez')
    })
    cy.contains('[data-cy=tarjeta-libro]', 'Mar adentro en Chiloé').within(() => {
      cy.get('[data-cy=copias-disponibles]').should('have.text', '4 disponibles')
      cy.contains('Nadie por ahora.')
    })
  })

  it('cambiar de género hace una consulta GraphQL nueva; volver a uno ya visto usa la caché', () => {
    cy.get('[data-cy=genero-ensayo]').click()
    cy.wait('@LibrosPorGenero').its('request.body.variables.genero').should('eq', 'ensayo')
    cy.get('[data-cy=conteo-libros]').should('have.text', '1 libro')
    cy.contains('[data-cy=tarjeta-libro]', 'Pensar la ciudad').should('contain', 'Sin copias disponibles')

    cy.get('[data-cy=genero-novela]').click()
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 10)
    cy.get('@graphql.all').should('have.length', 2) // Novela ya estaba en caché: no se volvió a pedir
  })

  it('busca por autor o ISBN y filtra los libros con copias disponibles', () => {
    cy.get('[data-cy=buscar-libro]').type('fuentealba')
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 4) // De los 10 mostrados, 4 son de Rosa Fuentealba
    cy.get('[data-cy=solo-disponibles]').check()
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 3).and('not.contain', 'El faro del sur')

    cy.get('[data-cy=buscar-libro]').clear().type('xyz')
    cy.get('[data-cy=sin-resultados]').should('be.visible').find('button').click()
    cy.get('[data-cy=buscar-libro]').should('have.value', '')
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 10)
  })

  it('el detalle del libro muestra quién lo tiene y desde cuándo; al volver se conservan los filtros', () => {
    cy.get('[data-cy=buscar-libro]').type('faro')
    cy.contains('[data-cy=enlace-libro]', 'El faro del sur').click()
    cy.wait('@DetalleLibro').its('request.body.variables').should('deep.equal', { isbn: '9780000000019' })

    cy.get('[data-cy=cabecera-libro]').should('contain', 'El faro del sur').and('contain', 'Rosa Fuentealba')
    cy.get('[data-cy=prestamos-vigentes] [data-cy=fila-prestamo]').should('have.length', 3)
    cy.get('[data-cy=prestamos-vigentes] [data-cy=fila-prestamo]')
      .first()
      .should('contain', 'Ana Pérez')
      .and('contain', '20 nov')
      .and('contain', 'Vencido · 9 días de atraso')
    cy.title().should('eq', 'El faro del sur | Lecturas para Todos')

    cy.get('[data-cy=volver-genero]').click()
    cy.get('[data-cy=buscar-libro]').should('have.value', 'faro') // Redux conservó la búsqueda
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 1)
  })

  it('si la consulta GraphQL falla, informa el problema y Reintentar recupera los libros', () => {
    cy.fallarGraphQL('LibrosPorGenero', 'Catálogo no disponible')
    cy.get('[data-cy=genero-cuento]').click()
    cy.get('[data-cy=mensaje-error]').should('contain', 'Catálogo no disponible')

    cy.backendDePrueba()
    cy.get('[data-cy=reintentar]').click()
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 3)
  })
})
