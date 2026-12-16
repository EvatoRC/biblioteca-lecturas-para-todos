// Backend de prueba para las pruebas E2E: arma las respuestas REST y GraphQL a partir de los datos
// fijos de cypress/fixtures/biblioteca.json. Es JavaScript simple (sin Cypress), así se puede leer
// y probar por separado. Lo usa el comando cy.backendDePrueba() de commands.js.
//
// Los datos de prueba son distintos a los del mock de la aplicación (src/mocks): las pruebas E2E no
// dependen de esos datos, y si alguien cambia el catálogo de la app, las pruebas siguen funcionando.

const vigentes = (datos) => datos.prestamos.filter((p) => !p.fechaDevuelto)

function copias(datos, libro) {
  const prestadas = vigentes(datos).filter((p) => p.isbn === libro.isbn).length
  return { __typename: 'Copias', totales: libro.copias, prestadas, disponibles: libro.copias - prestadas }
}

// ---------- REST ----------
export function respuestaRest(datos, ruta) {
  if (ruta === '/api/resumen') {
    const totalCopias = datos.libros.reduce((s, l) => s + l.copias, 0)
    const activos = vigentes(datos)
    return {
      totalLibros: datos.libros.length,
      totalCopias,
      copiasPrestadas: activos.length,
      copiasDisponibles: totalCopias - activos.length,
      totalUsuarios: datos.usuarios.length,
      prestamosActivos: activos.length,
      prestamosVencidos: activos.filter((p) => p.estado === 'vencido').length,
      totalGeneros: datos.generos.length,
    }
  }
  if (ruta === '/api/generos') {
    return datos.generos.map((g) => {
      const delGenero = datos.libros.filter((l) => l.genero === g.id).map((l) => copias(datos, l))
      return {
        ...g,
        totalLibros: delGenero.length,
        copiasPrestadas: delGenero.reduce((s, c) => s + c.prestadas, 0),
        copiasDisponibles: delGenero.reduce((s, c) => s + c.disponibles, 0),
      }
    })
  }
  if (ruta === '/api/usuarios') {
    return datos.usuarios.map(({ id, nombre, email, tipo }) => {
      const suyos = vigentes(datos).filter((p) => p.usuarioId === id)
      return {
        id,
        nombre,
        email,
        tipo,
        prestamosActivos: suyos.length,
        prestamosVencidos: suyos.filter((p) => p.estado === 'vencido').length,
      }
    })
  }
  return null
}

// ---------- GraphQL ----------
// Apollo necesita __typename en cada objeto para guardarlo en su caché
const genero = (datos, id) => ({ __typename: 'Genero', ...datos.generos.find((g) => g.id === id) })
const usuarioBasico = (datos, id) => {
  const u = datos.usuarios.find((x) => x.id === id)
  return { __typename: 'Usuario', id: u.id, nombre: u.nombre, email: u.email }
}
const prestamo = (p) => ({
  __typename: 'Prestamo',
  id: p.id,
  fechaPrestamo: p.fechaPrestamo,
  fechaDevolucionPrevista: p.fechaDevolucionPrevista,
  fechaDevuelto: p.fechaDevuelto,
  estado: p.estado,
  diasRestantes: p.diasRestantes,
})

function libro(datos, l) {
  return {
    __typename: 'Libro',
    isbn: l.isbn,
    titulo: l.titulo,
    autor: l.autor,
    anio: l.anio,
    copias: copias(datos, l),
    prestamosVigentes: vigentes(datos)
      .filter((p) => p.isbn === l.isbn)
      .map((p) => ({ ...prestamo(p), usuario: usuarioBasico(datos, p.usuarioId) })),
  }
}

export function respuestaGraphQL(datos, operacion, variables) {
  const ahora = new Date().toISOString()

  if (operacion === 'LibrosPorGenero') {
    const delGenero = datos.libros.filter((l) => l.genero === variables.genero)
    return {
      librosPorGenero: {
        __typename: 'LibrosPorGenero',
        total: delGenero.length,
        consultadoEn: ahora,
        genero: genero(datos, variables.genero),
        libros: delGenero.slice(0, 10).map((l) => libro(datos, l)),
      },
    }
  }

  if (operacion === 'DetalleLibro') {
    const l = datos.libros.find((x) => x.isbn === variables.isbn)
    if (!l) return { libro: null }
    return {
      libro: {
        ...libro(datos, l),
        consultadoEn: ahora,
        genero: genero(datos, l.genero),
        historial: datos.prestamos
          .filter((p) => p.isbn === l.isbn && p.fechaDevuelto)
          .map((p) => ({ ...prestamo(p), usuario: usuarioBasico(datos, p.usuarioId) })),
      },
    }
  }

  if (operacion === 'DetalleUsuario') {
    const u = datos.usuarios.find((x) => x.id === variables.id)
    if (!u) return { usuario: null }
    return {
      usuario: {
        __typename: 'Usuario',
        ...u,
        consultadoEn: ahora,
        prestamos: datos.prestamos
          .filter((p) => p.usuarioId === u.id)
          .map((p) => {
            const l = datos.libros.find((x) => x.isbn === p.isbn)
            return { ...prestamo(p), libro: { __typename: 'Libro', isbn: l.isbn, titulo: l.titulo, autor: l.autor } }
          }),
      },
    }
  }

  return null
}
