import { normalizar } from './formato'

// Funciones puras para filtrar y ordenar lo que muestran las vistas (se prueban sin renderizar nada)

// Aplica la búsqueda (título, autor o ISBN) y "solo con copias disponibles" a los libros recibidos
export function filtrarLibros(libros, { busquedaLibro, soloDisponibles }) {
  const texto = normalizar(busquedaLibro.trim())
  return libros.filter((l) => {
    if (soloDisponibles && l.copias.disponibles === 0) return false
    if (!texto) return true
    return [l.titulo, l.autor, l.isbn].some((campo) => normalizar(campo).includes(texto))
  })
}

// Aplica la búsqueda (nombre o correo) y "solo con préstamos vencidos" a la lista de usuarios
export function filtrarUsuarios(usuarios, { busquedaUsuario, soloConVencidos }) {
  const texto = normalizar(busquedaUsuario.trim())
  return usuarios.filter(
    (u) =>
      (!soloConVencidos || u.prestamosVencidos > 0) &&
      (!texto || normalizar(u.nombre).includes(texto) || normalizar(u.email).includes(texto))
  )
}

// Separa los préstamos de un usuario: vigentes (primero los que vencen antes) y devueltos (más recientes primero)
export function separarPrestamos(prestamos) {
  const vigentes = prestamos
    .filter((p) => !p.fechaDevuelto)
    .sort((a, b) => a.fechaDevolucionPrevista.localeCompare(b.fechaDevolucionPrevista))
  const devueltos = prestamos.filter((p) => p.fechaDevuelto).sort((a, b) => b.fechaDevuelto.localeCompare(a.fechaDevuelto))
  return { vigentes, devueltos }
}
