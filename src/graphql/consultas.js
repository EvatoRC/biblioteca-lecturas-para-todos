import { gql } from '@apollo/client'

// Campos de un préstamo que se muestran en las tablas
const CAMPOS_PRESTAMO = `
  id
  fechaPrestamo
  fechaDevolucionPrevista
  fechaDevuelto
  estado
  diasRestantes
`

// Libros de un género (máximo 10) con sus copias y quiénes tienen copias prestadas.
// Una sola consulta trae libros, copias y usuarios: con REST harían falta varias peticiones.
export const LIBROS_POR_GENERO = gql`
  query LibrosPorGenero($genero: ID!) {
    librosPorGenero(genero: $genero, limite: 10) {
      total
      consultadoEn
      genero {
        id
        nombre
      }
      libros {
        isbn
        titulo
        autor
        anio
        copias {
          totales
          prestadas
          disponibles
        }
        prestamosVigentes {
          ${CAMPOS_PRESTAMO}
          usuario {
            id
            nombre
          }
        }
      }
    }
  }
`

// Detalle de un libro: préstamos vigentes y el historial de devoluciones
export const DETALLE_LIBRO = gql`
  query DetalleLibro($isbn: ID!) {
    libro(isbn: $isbn) {
      isbn
      titulo
      autor
      anio
      consultadoEn
      genero {
        id
        nombre
      }
      copias {
        totales
        prestadas
        disponibles
      }
      prestamosVigentes {
        ${CAMPOS_PRESTAMO}
        usuario {
          id
          nombre
          email
        }
      }
      historial {
        ${CAMPOS_PRESTAMO}
        usuario {
          id
          nombre
        }
      }
    }
  }
`

// Detalle de un usuario con todos sus préstamos y los datos de cada libro (título, autor, ISBN)
export const DETALLE_USUARIO = gql`
  query DetalleUsuario($id: ID!) {
    usuario(id: $id) {
      id
      nombre
      email
      tipo
      fechaRegistro
      consultadoEn
      prestamos {
        ${CAMPOS_PRESTAMO}
        libro {
          isbn
          titulo
          autor
        }
      }
    }
  }
`
