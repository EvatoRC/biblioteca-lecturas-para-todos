import { createSlice } from '@reduxjs/toolkit'

// Estado de los filtros de búsqueda. Vive en Redux para que se conserve al cambiar de vista:
// si eliges "Misterio", vas al detalle de un libro y vuelves, el filtro sigue en "Misterio".
// generoSeleccionado = null mientras la persona no elija uno: la vista muestra el primero que entregue la API
const estadoInicial = {
  generoSeleccionado: null,
  busquedaLibro: '',
  soloDisponibles: false,
  busquedaUsuario: '',
  soloConVencidos: false,
}

const filtrosSlice = createSlice({
  name: 'filtros',
  initialState: estadoInicial,
  reducers: {
    // Al cambiar de género se limpia la búsqueda, porque correspondía a otra lista.
    // Si es el mismo género (ej: "Volver a Misterio" desde un detalle), la búsqueda se mantiene.
    seleccionarGenero(estado, accion) {
      if (estado.generoSeleccionado !== accion.payload) estado.busquedaLibro = ''
      estado.generoSeleccionado = accion.payload
    },
    cambiarBusquedaLibro(estado, accion) {
      estado.busquedaLibro = accion.payload
    },
    alternarSoloDisponibles(estado) {
      estado.soloDisponibles = !estado.soloDisponibles
    },
    cambiarBusquedaUsuario(estado, accion) {
      estado.busquedaUsuario = accion.payload
    },
    alternarSoloConVencidos(estado) {
      estado.soloConVencidos = !estado.soloConVencidos
    },
    limpiarFiltrosLibros(estado) {
      estado.busquedaLibro = ''
      estado.soloDisponibles = false
    },
  },
})

export const {
  seleccionarGenero,
  cambiarBusquedaLibro,
  alternarSoloDisponibles,
  cambiarBusquedaUsuario,
  alternarSoloConVencidos,
  limpiarFiltrosLibros,
} = filtrosSlice.actions

// Selectores: funciones para leer partes del estado desde los componentes (con useSelector)
export const seleccionarFiltros = (estado) => estado.filtros

export default filtrosSlice.reducer
