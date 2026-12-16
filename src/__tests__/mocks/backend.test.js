import { graphql as ejecutarGraphQL } from 'graphql'
import { schema, resolvers } from '../../mocks/schema'
import { configMock } from '../../mocks/config'
import { libros, prestamos } from '../../mocks/data'
import {
  copiasDe,
  diasRestantes,
  estadoPrestamo,
  obtenerPrestamos,
  resumenGeneral,
  resumenGeneros,
  resumenUsuarios,
} from '../../mocks/biblioteca'

// Ejecuta una consulta contra el esquema GraphQL del mock, igual que lo hace el handler de MSW
const consultar = (source, variableValues) => ejecutarGraphQL({ schema, source, rootValue: resolvers, variableValues })

const CIEN_ANIOS = '9789561001374'

describe('backend simulado: reglas de la biblioteca', () => {
  const hoyOriginal = configMock.hoy
  afterEach(() => {
    configMock.hoy = hoyOriginal
  })

  test('los datos son coherentes: nunca hay más préstamos vigentes que copias de un libro', () => {
    for (const libro of libros) {
      const { totales, prestadas, disponibles } = copiasDe(libro)
      expect(prestadas).toBeLessThanOrEqual(totales)
      expect(prestadas + disponibles).toBe(totales)
    }
  })

  test('todos los ISBN son ISBN-13 válidos (dígito verificador correcto) y no se repiten', () => {
    const valido = (isbn) =>
      [...isbn].reduce((suma, d, i) => suma + Number(d) * (i % 2 === 0 ? 1 : 3), 0) % 10 === 0
    expect(libros.every((l) => /^\d{13}$/.test(l.isbn) && valido(l.isbn))).toBe(true)
    expect(new Set(libros.map((l) => l.isbn)).size).toBe(libros.length)
  })

  test('estado de un préstamo: activo, vencido o devuelto según la fecha de hoy', () => {
    expect(estadoPrestamo({ fechaDevolucionPrevista: '2026-12-20', fechaDevuelto: null })).toBe('activo')
    expect(estadoPrestamo({ fechaDevolucionPrevista: '2026-12-13', fechaDevuelto: null })).toBe('activo') // Vence hoy
    expect(estadoPrestamo({ fechaDevolucionPrevista: '2026-12-01', fechaDevuelto: null })).toBe('vencido')
    expect(estadoPrestamo({ fechaDevolucionPrevista: '2026-12-01', fechaDevuelto: '2026-11-30' })).toBe('devuelto')
  })

  test('días restantes: positivos antes del plazo, negativos con atraso y null si se devolvió', () => {
    expect(diasRestantes({ fechaDevolucionPrevista: '2026-12-20', fechaDevuelto: null })).toBe(7)
    expect(diasRestantes({ fechaDevolucionPrevista: '2026-12-10', fechaDevuelto: null })).toBe(-3)
    expect(diasRestantes({ fechaDevolucionPrevista: '2026-12-10', fechaDevuelto: '2026-12-09' })).toBeNull()
  })

  test('las fechas se corren según el día de hoy: los préstamos siempre se ven recientes', () => {
    // Con hoy = fecha de los datos, las fechas quedan tal cual están escritas
    expect(obtenerPrestamos()[0].fechaPrestamo).toBe(prestamos[0].fechaPrestamo)

    // Diez días después, todas las fechas avanzan diez días y los estados no cambian
    configMock.hoy = () => new Date('2026-12-23T12:00:00')
    const corridos = obtenerPrestamos()
    expect(corridos[0].fechaPrestamo).toBe('2026-12-19') // Era 2026-12-09
    const devuelto = corridos.find((p) => p.fechaDevuelto)
    const original = prestamos.find((p) => p.id === devuelto.id)
    expect(Date.parse(devuelto.fechaDevuelto) - Date.parse(original.fechaDevuelto)).toBe(10 * 86400000)
    expect(resumenGeneral().prestamosVencidos).toBe(10)
  })

  test('resúmenes REST: cifras generales, por género y por usuario', () => {
    expect(resumenGeneral()).toEqual({
      totalLibros: 40,
      totalCopias: 116,
      copiasPrestadas: 26,
      copiasDisponibles: 90,
      totalUsuarios: 12,
      prestamosActivos: 26,
      prestamosVencidos: 10,
      totalGeneros: 7,
    })
    expect(resumenGeneros()[0]).toEqual({
      id: 'ficcion',
      nombre: 'Ficción',
      totalLibros: 12,
      copiasPrestadas: 7,
      copiasDisponibles: 29,
    })
    expect(resumenUsuarios().find((u) => u.id === 'U007')).toMatchObject({ prestamosActivos: 0, prestamosVencidos: 0 })
  })
})

describe('backend simulado: esquema GraphQL', () => {
  test('librosPorGenero entrega como máximo 10 libros, junto al total del género', async () => {
    const { data, errors } = await consultar('{ librosPorGenero(genero: "ficcion") { total libros { titulo } } }')
    expect(errors).toBeUndefined()
    expect(data.librosPorGenero.total).toBe(12)
    expect(data.librosPorGenero.libros).toHaveLength(10)
  })

  test('librosPorGenero rechaza un límite mayor a 10 y un género inexistente', async () => {
    const limite = await consultar('{ librosPorGenero(genero: "ficcion", limite: 11) { total } }')
    expect(limite.errors[0].message).toBe('El límite debe estar entre 1 y 10 libros por género')

    const genero = await consultar('{ librosPorGenero(genero: "terror") { total } }')
    expect(genero.errors[0].message).toBe('El género "terror" no existe')
  })

  test('un libro trae sus copias y quién tiene cada copia prestada', async () => {
    const { data } = await consultar(
      `query ($isbn: ID!) { libro(isbn: $isbn) {
        titulo genero { nombre } copias { totales prestadas disponibles }
        prestamosVigentes { estado diasRestantes usuario { nombre } }
        historial { id }
      } }`,
      { isbn: CIEN_ANIOS }
    )
    expect(data.libro).toMatchObject({
      titulo: 'Cien años de soledad',
      genero: { nombre: 'Ficción' },
      copias: { totales: 3, prestadas: 3, disponibles: 0 },
      historial: [],
    })
    expect(data.libro.prestamosVigentes.map((p) => p.usuario.nombre)).toEqual([
      'Camila Rojas',
      'Florencia Muñoz',
      'Diego Castillo',
    ])
    expect(data.libro.prestamosVigentes[0]).toMatchObject({ estado: 'vencido', diasRestantes: -9 })
  })

  test('un usuario trae sus préstamos con los datos de cada libro; soloVigentes deja fuera los devueltos', async () => {
    const consulta = `query ($id: ID!, $vigentes: Boolean) { usuario(id: $id) {
      nombre prestamos(soloVigentes: $vigentes) { fechaDevuelto libro { titulo autor isbn } }
    } }`
    const todos = await consultar(consulta, { id: 'U002', vigentes: false })
    expect(todos.data.usuario.nombre).toBe('Matías Fuentes')
    expect(todos.data.usuario.prestamos).toHaveLength(6)
    expect(todos.data.usuario.prestamos[0].libro).toEqual({
      titulo: 'Las venas abiertas de América Latina',
      autor: 'Eduardo Galeano',
      isbn: '9789561043848',
    })

    const vigentes = await consultar(consulta, { id: 'U002', vigentes: true })
    expect(vigentes.data.usuario.prestamos).toHaveLength(4)
  })

  test('libro y usuario inexistentes responden null (no un error)', async () => {
    const { data, errors } = await consultar('{ libro(isbn: "123") { titulo } usuario(id: "U999") { nombre } }')
    expect(errors).toBeUndefined()
    expect(data).toEqual({ libro: null, usuario: null })
  })

  test('las relaciones permiten ir de un préstamo al libro y de vuelta al usuario', async () => {
    const { data } = await consultar(
      '{ usuario(id: "U001") { prestamos(soloVigentes: true) { libro { prestamosVigentes { usuario { id } } } } } }'
    )
    const lectores = data.usuario.prestamos.flatMap((p) => p.libro.prestamosVigentes.map((v) => v.usuario.id))
    expect(lectores).toContain('U001')
  })
})
