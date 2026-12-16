// Funciones de formato (puras: no dependen de React ni del estado)

export const TIPOS_USUARIO = {
  estudiante: 'Estudiante',
  docente: 'Docente',
  vecino: 'Vecino/a',
}

export const ESTADOS_PRESTAMO = {
  activo: { nombre: 'Al día', clases: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' },
  vencido: { nombre: 'Vencido', clases: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200' },
  devuelto: { nombre: 'Devuelto', clases: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' },
}

// "2026-12-01" → "1 dic 2026". Se agrega mediodía porque "2026-12-01" sin hora se interpreta
// como medianoche UTC, y en Chile se mostraría el día anterior.
export function formatoFecha(texto) {
  if (!texto) return '—'
  return new Date(`${texto}T12:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Texto del plazo de un préstamo según los días que faltan
export function textoPlazo(dias) {
  if (dias === null || dias === undefined) return ''
  if (dias === 0) return 'vence hoy'
  if (dias > 0) return `quedan ${dias} ${dias === 1 ? 'día' : 'días'}`
  const atraso = -dias
  return `${atraso} ${atraso === 1 ? 'día' : 'días'} de atraso`
}

// "9789561001370" → "978-956-100137-0" (formato habitual de lectura de un ISBN-13)
export function formatoIsbn(isbn) {
  if (!/^\d{13}$/.test(isbn)) return isbn
  return `${isbn.slice(0, 3)}-${isbn.slice(3, 6)}-${isbn.slice(6, 12)}-${isbn.slice(12)}`
}

// Quita tildes y mayúsculas para comparar textos ("garcia" encuentra "García")
export const normalizar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

// Iniciales para el avatar de un usuario: "Camila Rojas" → "CR"
export const iniciales = (nombre) =>
  nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

// Momento en que se obtuvieron unos datos: "hoy a las 15:20" o "19 nov, 15:20"
export function formatoMomento(timestamp) {
  const fecha = new Date(timestamp)
  const hora = fecha.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  if (fecha.toDateString() === new Date().toDateString()) return `hoy a las ${hora}`
  return `${fecha.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}, ${hora}`
}
