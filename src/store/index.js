import { configureStore } from '@reduxjs/toolkit'
import filtrosReducer from './filtrosSlice'
import preferenciasReducer from './preferenciasSlice'

const CLAVE_PREFERENCIAS = 'preferencias'

function leerPreferencias() {
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_PREFERENCIAS))
    return guardadas?.tema === 'oscuro' || guardadas?.tema === 'claro' ? guardadas : undefined
  } catch {
    return undefined
  }
}

// Crea el store de Redux. Es una función para que cada prueba pueda usar un store nuevo.
//  - filtros: género elegido, búsquedas y casillas de filtro
//  - preferencias: tema claro u oscuro (se recupera de localStorage al iniciar)
// Los datos que vienen de las APIs NO se guardan aquí: REST los cachea services/api.js y
// GraphQL los cachea Apollo. Redux guarda solo el estado de la interfaz.
export function crearStore() {
  const preferencias = leerPreferencias()
  const store = configureStore({
    reducer: {
      filtros: filtrosReducer,
      preferencias: preferenciasReducer,
    },
    preloadedState: preferencias ? { preferencias } : undefined,
  })

  // Cada vez que cambia el tema, se guarda para la próxima visita
  let temaAnterior = store.getState().preferencias.tema
  store.subscribe(() => {
    const { preferencias: actuales } = store.getState()
    if (actuales.tema !== temaAnterior) {
      temaAnterior = actuales.tema
      localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(actuales))
    }
  })

  return store
}
