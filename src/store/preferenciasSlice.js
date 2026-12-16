import { createSlice } from '@reduxjs/toolkit'

// Preferencias de la persona (tema claro u oscuro). Se guardan en localStorage (ver store/index.js).
const preferenciasSlice = createSlice({
  name: 'preferencias',
  initialState: { tema: 'claro' },
  reducers: {
    alternarTema(estado) {
      estado.tema = estado.tema === 'claro' ? 'oscuro' : 'claro'
    },
  },
})

export const { alternarTema } = preferenciasSlice.actions
export const seleccionarTema = (estado) => estado.preferencias.tema

export default preferenciasSlice.reducer
