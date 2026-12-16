import { buildSchema } from 'graphql'
import {
  LIMITE_POR_GENERO,
  buscarGenero,
  buscarLibro,
  buscarUsuario,
  copiasDe,
  diasRestantes,
  estadoPrestamo,
  librosDelGenero,
  obtenerPrestamos,
} from './biblioteca'

// Esquema GraphQL del mock. Con buildSchema + graphql() el mock se comporta como un
// servidor real: valida la consulta y devuelve SOLO los campos que el cliente pidió.
// Los tipos se relacionan entre sí (Libro → Prestamo → Usuario → Prestamo → Libro), así una
// sola consulta puede traer un libro con quiénes lo tienen, o un usuario con sus libros.
export const schema = buildSchema(`
  type Genero {
    id: ID!
    nombre: String!
  }

  type Copias {
    totales: Int!
    prestadas: Int!
    disponibles: Int!
  }

  type Libro {
    isbn: ID!
    titulo: String!
    autor: String!
    anio: Int!
    genero: Genero!
    copias: Copias!
    "Préstamos sin devolver (activos y vencidos)"
    prestamosVigentes: [Prestamo!]!
    "Préstamos ya devueltos"
    historial: [Prestamo!]!
    consultadoEn: String!
  }

  type Usuario {
    id: ID!
    nombre: String!
    email: String!
    tipo: String!
    fechaRegistro: String!
    "Todos sus préstamos; con soloVigentes: true, solo los que no ha devuelto"
    prestamos(soloVigentes: Boolean = false): [Prestamo!]!
    consultadoEn: String!
  }

  type Prestamo {
    id: ID!
    libro: Libro!
    usuario: Usuario!
    fechaPrestamo: String!
    fechaDevolucionPrevista: String!
    "null mientras no se devuelva"
    fechaDevuelto: String
    "activo, vencido o devuelto"
    estado: String!
    "Días para la devolución (negativo si está vencido, null si ya se devolvió)"
    diasRestantes: Int
  }

  type LibrosPorGenero {
    genero: Genero!
    "Cantidad total de libros del género"
    total: Int!
    "Como máximo 10 libros"
    libros: [Libro!]!
    consultadoEn: String!
  }

  type Query {
    librosPorGenero(genero: ID!, limite: Int = 10): LibrosPorGenero!
    libro(isbn: ID!): Libro
    usuario(id: ID!): Usuario
  }
`)

const ahora = () => new Date().toISOString()

// --- Objetos del esquema. Los campos relacionados son funciones: solo se calculan si la consulta los pide ---

function aLibro(l) {
  return {
    isbn: l.isbn,
    titulo: l.titulo,
    autor: l.autor,
    anio: l.anio,
    genero: () => buscarGenero(l.genero),
    copias: () => copiasDe(l),
    prestamosVigentes: () => obtenerPrestamos().filter((p) => p.isbn === l.isbn && !p.fechaDevuelto).map(aPrestamo),
    historial: () => obtenerPrestamos().filter((p) => p.isbn === l.isbn && p.fechaDevuelto).map(aPrestamo),
    consultadoEn: ahora,
  }
}

function aUsuario(u) {
  return {
    ...u,
    prestamos: ({ soloVigentes }) =>
      obtenerPrestamos().filter((p) => p.usuarioId === u.id && (!soloVigentes || !p.fechaDevuelto)).map(aPrestamo),
    consultadoEn: ahora,
  }
}

function aPrestamo(p) {
  return {
    id: p.id,
    libro: () => aLibro(buscarLibro(p.isbn)),
    usuario: () => aUsuario(buscarUsuario(p.usuarioId)),
    fechaPrestamo: p.fechaPrestamo,
    fechaDevolucionPrevista: p.fechaDevolucionPrevista,
    fechaDevuelto: p.fechaDevuelto,
    estado: () => estadoPrestamo(p),
    diasRestantes: () => diasRestantes(p),
  }
}

// --- Resolvers: qué devuelve cada campo de Query ---
export const resolvers = {
  librosPorGenero: ({ genero, limite }) => {
    const datosGenero = buscarGenero(genero)
    if (!datosGenero) throw new Error(`El género "${genero}" no existe`)
    if (limite < 1 || limite > LIMITE_POR_GENERO) {
      throw new Error(`El límite debe estar entre 1 y ${LIMITE_POR_GENERO} libros por género`)
    }
    const delGenero = librosDelGenero(genero)
    return {
      genero: datosGenero,
      total: delGenero.length,
      libros: delGenero.slice(0, limite).map(aLibro),
      consultadoEn: ahora(),
    }
  },

  libro: ({ isbn }) => {
    const l = buscarLibro(isbn)
    return l ? aLibro(l) : null
  },

  usuario: ({ id }) => {
    const u = buscarUsuario(id)
    return u ? aUsuario(u) : null
  },
}
