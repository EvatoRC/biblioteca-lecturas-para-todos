import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { alternarTema, seleccionarTema } from '../store/preferenciasSlice'
import VolverArriba from './VolverArriba'
import LimiteErrores from './LimiteErrores'

const claseEnlace = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-white/15 text-white' : 'text-marca-100 hover:bg-white/10 hover:text-white'
  }`

// Estructura común: header con navegación y cambio de tema, contenido de cada ruta y footer
export default function Layout() {
  const tema = useSelector(seleccionarTema)
  const dispatch = useDispatch()

  // Tailwind activa las clases "dark:" cuando <html> tiene la clase "dark" (darkMode: 'class')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'oscuro')
  }, [tema])

  return (
    <div className="flex min-h-screen flex-col">
      <VolverArriba />
      <header className="bg-marca-800 shadow dark:bg-marca-950">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-titulo text-xl font-bold text-white" data-cy="logo">
            <span aria-hidden="true">📚</span> Lecturas para Todos
          </NavLink>
          <div className="flex flex-wrap items-center gap-1">
            <nav className="flex flex-wrap gap-1" aria-label="Navegación principal" data-cy="menu">
              <NavLink to="/" end className={claseEnlace}>
                Inicio
              </NavLink>
              <NavLink to="/libros" className={claseEnlace}>
                Libros
              </NavLink>
              <NavLink to="/usuarios" className={claseEnlace}>
                Usuarios
              </NavLink>
            </nav>
            <button
              className="ml-1 rounded-lg px-3 py-2 text-lg text-white hover:bg-white/10"
              onClick={() => dispatch(alternarTema())}
              aria-label={tema === 'oscuro' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              title={tema === 'oscuro' ? 'Tema claro' : 'Tema oscuro'}
              data-cy="cambiar-tema"
            >
              {tema === 'oscuro' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {/* Si una vista falla, el menú sigue funcionando */}
        <LimiteErrores>
          <Outlet />
        </LimiteErrores>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Biblioteca comunitaria Lecturas para Todos · Resúmenes vía API REST mock · Libros, copias y préstamos vía API
        GraphQL mock (MSW + Apollo Client) · Estado de la interfaz con Redux Toolkit
      </footer>
    </div>
  )
}
