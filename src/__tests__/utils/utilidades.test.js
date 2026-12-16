import { formatoFecha, formatoIsbn, formatoMomento, iniciales, normalizar, textoPlazo } from '../../utils/formato'
import { filtrarLibros, filtrarUsuarios, separarPrestamos } from '../../utils/filtros'

// Funciones puras: misma entrada, misma salida. Solo Jest, sin renderizar nada.
describe('utils/formato', () => {
  test('formatoFecha muestra la fecha en español sin correrse de día', () => {
    expect(formatoFecha('2026-12-01')).toMatch(/^1 dic\.? 2026$/)
    expect(formatoFecha(null)).toBe('—')
  })

  test.each([
    [5, 'quedan 5 días'],
    [1, 'quedan 1 día'],
    [0, 'vence hoy'],
    [-1, '1 día de atraso'],
    [-4, '4 días de atraso'],
    [null, ''],
  ])('textoPlazo(%s) → "%s"', (dias, texto) => {
    expect(textoPlazo(dias)).toBe(texto)
  })

  test('formatoIsbn separa un ISBN-13 y deja tal cual lo que no lo es', () => {
    expect(formatoIsbn('9789561001374')).toBe('978-956-100137-4')
    expect(formatoIsbn('123')).toBe('123')
  })

  test('normalizar e iniciales', () => {
    expect(normalizar('García MÁRQUEZ')).toBe('garcia marquez')
    expect(iniciales('Camila Rojas Pérez')).toBe('CR')
  })

  test('formatoMomento: "hoy a las" con hora de 24 h, o día y mes si es otro día', () => {
    expect(formatoMomento(new Date().setHours(15, 20, 0, 0))).toBe('hoy a las 15:20')
    expect(formatoMomento(new Date(2026, 10, 18, 13, 56).getTime())).toMatch(/18 nov.*13:56/)
  })
})

describe('utils/filtros', () => {
  const libros = [
    { isbn: '9789561001374', titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', copias: { disponibles: 0 } },
    { isbn: '9789561003115', titulo: 'Rayuela', autor: 'Julio Cortázar', copias: { disponibles: 3 } },
  ]
  const sinFiltros = { busquedaLibro: '', soloDisponibles: false }

  test('filtrarLibros busca por título, autor o ISBN, sin importar tildes ni mayúsculas', () => {
    expect(filtrarLibros(libros, sinFiltros)).toHaveLength(2)
    expect(filtrarLibros(libros, { ...sinFiltros, busquedaLibro: '  garcia ' }).map((l) => l.titulo)).toEqual([
      'Cien años de soledad',
    ])
    expect(filtrarLibros(libros, { ...sinFiltros, busquedaLibro: 'RAYUELA' })).toHaveLength(1)
    expect(filtrarLibros(libros, { ...sinFiltros, busquedaLibro: '1003115' })).toHaveLength(1)
  })

  test('filtrarLibros con "solo disponibles" deja fuera los libros sin copias', () => {
    expect(filtrarLibros(libros, { ...sinFiltros, soloDisponibles: true }).map((l) => l.titulo)).toEqual(['Rayuela'])
  })

  test('filtrarUsuarios por nombre o correo y por préstamos vencidos', () => {
    const usuarios = [
      { nombre: 'Matías Fuentes', email: 'matias.fuentes@correo.cl', prestamosVencidos: 1 },
      { nombre: 'Isidora Pizarro', email: 'isidora.pizarro@correo.cl', prestamosVencidos: 0 },
    ]
    const base = { busquedaUsuario: '', soloConVencidos: false }
    expect(filtrarUsuarios(usuarios, { ...base, busquedaUsuario: 'matias' })).toHaveLength(1)
    expect(filtrarUsuarios(usuarios, { ...base, busquedaUsuario: 'pizarro@' })).toHaveLength(1)
    expect(filtrarUsuarios(usuarios, { ...base, soloConVencidos: true }).map((u) => u.nombre)).toEqual(['Matías Fuentes'])
  })

  test('separarPrestamos: vigentes por fecha límite más cercana y devueltos del más reciente al más antiguo', () => {
    const { vigentes, devueltos } = separarPrestamos([
      { id: 'a', fechaDevolucionPrevista: '2026-12-21', fechaDevuelto: null },
      { id: 'b', fechaDevolucionPrevista: '2026-10-18', fechaDevuelto: '2026-10-11' },
      { id: 'c', fechaDevolucionPrevista: '2026-12-08', fechaDevuelto: null },
      { id: 'd', fechaDevolucionPrevista: '2026-11-17', fechaDevuelto: '2026-11-13' },
    ])
    expect(vigentes.map((p) => p.id)).toEqual(['c', 'a'])
    expect(devueltos.map((p) => p.id)).toEqual(['d', 'b'])
  })
})
