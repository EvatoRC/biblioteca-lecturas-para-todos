import { FECHA_DATOS, generos, libros, usuarios, prestamos as prestamosGuardados } from './data'
import { configMock } from './config'

// Lógica del backend simulado, compartida por REST (handlers.js) y GraphQL (schema.js).
// Así ambas APIs calculan las copias y los estados exactamente de la misma forma.

export const LIMITE_POR_GENERO = 10

const DIA_MS = 86400000

// Fecha local de hoy en formato "2026-12-13" (sin pasar por UTC, que en Chile adelantaría el día de noche)
function fechaDeHoy() {
  const hoy = configMock.hoy()
  return [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

const diasEntre = (desde, hasta) => Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA_MS)

function sumarDias(fecha, dias) {
  if (!fecha || dias === 0) return fecha
  return new Date(Date.parse(fecha) + dias * DIA_MS).toISOString().slice(0, 10)
}

// Préstamos con las fechas corridas a la fecha de hoy (ver comentario en data.js)
export function obtenerPrestamos() {
  const desfase = diasEntre(FECHA_DATOS, fechaDeHoy())
  return prestamosGuardados.map((p) => ({
    ...p,
    fechaPrestamo: sumarDias(p.fechaPrestamo, desfase),
    fechaDevolucionPrevista: sumarDias(p.fechaDevolucionPrevista, desfase),
    fechaDevuelto: sumarDias(p.fechaDevuelto, desfase),
  }))
}

// "activo": prestado y dentro del plazo · "vencido": prestado y pasó la fecha · "devuelto"
export function estadoPrestamo(p) {
  if (p.fechaDevuelto) return 'devuelto'
  return p.fechaDevolucionPrevista < fechaDeHoy() ? 'vencido' : 'activo'
}

// Días que faltan para la devolución (negativo si está vencido). null si ya se devolvió.
export function diasRestantes(p) {
  if (p.fechaDevuelto) return null
  return diasEntre(fechaDeHoy(), p.fechaDevolucionPrevista)
}

export const prestamosVigentes = () => obtenerPrestamos().filter((p) => !p.fechaDevuelto)

export function copiasDe(libro) {
  const prestadas = prestamosVigentes().filter((p) => p.isbn === libro.isbn).length
  return { totales: libro.copias, prestadas, disponibles: libro.copias - prestadas }
}

export const buscarGenero = (id) => generos.find((g) => g.id === id)
export const buscarLibro = (isbn) => libros.find((l) => l.isbn === isbn)
export const buscarUsuario = (id) => usuarios.find((u) => u.id === id)
export const librosDelGenero = (genero) => libros.filter((l) => l.genero === genero)

// Resúmenes que entrega la API REST
export function resumenGeneros() {
  return generos.map((g) => {
    const delGenero = librosDelGenero(g.id)
    const copias = delGenero.map(copiasDe)
    return {
      id: g.id,
      nombre: g.nombre,
      totalLibros: delGenero.length,
      copiasPrestadas: copias.reduce((s, c) => s + c.prestadas, 0),
      copiasDisponibles: copias.reduce((s, c) => s + c.disponibles, 0),
    }
  })
}

export function resumenUsuarios() {
  return usuarios.map((u) => {
    const vigentes = prestamosVigentes().filter((p) => p.usuarioId === u.id)
    return {
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      tipo: u.tipo,
      prestamosActivos: vigentes.length,
      prestamosVencidos: vigentes.filter((p) => estadoPrestamo(p) === 'vencido').length,
    }
  })
}

export function resumenGeneral() {
  const vigentes = prestamosVigentes()
  const totalCopias = libros.reduce((s, l) => s + l.copias, 0)
  return {
    totalLibros: libros.length,
    totalCopias,
    copiasPrestadas: vigentes.length,
    copiasDisponibles: totalCopias - vigentes.length,
    totalUsuarios: usuarios.length,
    prestamosActivos: vigentes.length,
    prestamosVencidos: vigentes.filter((p) => estadoPrestamo(p) === 'vencido').length,
    totalGeneros: generos.length,
  }
}
