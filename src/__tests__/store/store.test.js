import { crearStore } from '../../store'
import {
  alternarSoloConVencidos,
  alternarSoloDisponibles,
  cambiarBusquedaLibro,
  cambiarBusquedaUsuario,
  limpiarFiltrosLibros,
  seleccionarFiltros,
  seleccionarGenero,
} from '../../store/filtrosSlice'
import { alternarTema, seleccionarTema } from '../../store/preferenciasSlice'

describe('store de Redux', () => {
  test('estado inicial: sin género elegido, sin búsquedas y tema claro', () => {
    const store = crearStore()
    expect(seleccionarFiltros(store.getState())).toEqual({
      generoSeleccionado: null,
      busquedaLibro: '',
      soloDisponibles: false,
      busquedaUsuario: '',
      soloConVencidos: false,
    })
    expect(seleccionarTema(store.getState())).toBe('claro')
  })

  test('filtros de libros: al cambiar de género se limpia la búsqueda, pero no "solo disponibles"', () => {
    const store = crearStore()
    store.dispatch(cambiarBusquedaLibro('borges'))
    store.dispatch(alternarSoloDisponibles())
    store.dispatch(seleccionarGenero('misterio'))
    expect(seleccionarFiltros(store.getState())).toMatchObject({
      generoSeleccionado: 'misterio',
      busquedaLibro: '',
      soloDisponibles: true,
    })

    // Elegir el mismo género (ej: al volver desde un detalle) conserva la búsqueda
    store.dispatch(cambiarBusquedaLibro('christie'))
    store.dispatch(seleccionarGenero('misterio'))
    expect(seleccionarFiltros(store.getState()).busquedaLibro).toBe('christie')

    store.dispatch(limpiarFiltrosLibros())
    expect(seleccionarFiltros(store.getState())).toMatchObject({ busquedaLibro: '', soloDisponibles: false })
  })

  test('filtros de usuarios', () => {
    const store = crearStore()
    store.dispatch(cambiarBusquedaUsuario('rojas'))
    store.dispatch(alternarSoloConVencidos())
    expect(seleccionarFiltros(store.getState())).toMatchObject({ busquedaUsuario: 'rojas', soloConVencidos: true })
  })

  test('el tema se alterna y se guarda en localStorage para la próxima visita', () => {
    const store = crearStore()
    store.dispatch(cambiarBusquedaUsuario('x')) // Otro cambio: no escribe preferencias
    expect(localStorage.getItem('preferencias')).toBeNull()

    store.dispatch(alternarTema())
    expect(seleccionarTema(store.getState())).toBe('oscuro')
    expect(JSON.parse(localStorage.getItem('preferencias'))).toEqual({ tema: 'oscuro' })

    // Un store nuevo (como al recargar la página) parte con el tema guardado
    expect(seleccionarTema(crearStore().getState())).toBe('oscuro')
  })

  test.each([['{no es json'], ['{"tema":"morado"}']])('preferencias guardadas inválidas (%s) se ignoran', (guardado) => {
    localStorage.setItem('preferencias', guardado)
    expect(seleccionarTema(crearStore().getState())).toBe('claro')
  })
})
