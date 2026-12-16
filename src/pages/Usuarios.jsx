import { NavLink, Outlet, useParams } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { useApi } from '../hooks/useApi'
import { useTitulo } from '../hooks/useTitulo'
import { urls } from '../services/api'
import { alternarSoloConVencidos, cambiarBusquedaUsuario, seleccionarFiltros } from '../store/filtrosSlice'
import { TIPOS_USUARIO, iniciales } from '../utils/formato'
import { filtrarUsuarios } from '../utils/filtros'
import ContenidoRemoto from '../components/ContenidoRemoto'

// Usuarios: lista (REST) a la izquierda y, a la derecha, el detalle del usuario elegido (ruta anidada
// /usuarios/:id, con GraphQL). En pantallas chicas el detalle aparece debajo de la lista.
export default function Usuarios() {
  useTitulo('Usuarios')
  const dispatch = useDispatch()
  const filtros = useSelector(seleccionarFiltros)
  const usuarios = useApi(urls.usuarios())
  // UseParams en la ruta padre también entrega los parámetros de la ruta hija (/usuarios/:idUsuario)
  const { idUsuario } = useParams()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="titulo-pagina">Usuarios y préstamos</h1>
        <p className="texto-suave mt-1">Elige una persona para ver los libros que tiene prestados y sus fechas.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        {/* En pantallas chicas, con un usuario elegido se muestra solo su detalle (lista y detalle no caben juntos) */}
        <aside className={`space-y-3 ${idUsuario ? 'hidden lg:block' : ''}`} data-cy="panel-usuarios">
          <input
            type="search"
            className="campo"
            placeholder="Buscar por nombre o correo"
            aria-label="Buscar usuario"
            value={filtros.busquedaUsuario}
            onChange={(e) => dispatch(cambiarBusquedaUsuario(e.target.value))}
            data-cy="buscar-usuario"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-marca-600"
              checked={filtros.soloConVencidos}
              onChange={() => dispatch(alternarSoloConVencidos())}
              data-cy="solo-vencidos"
            />
            Solo con préstamos vencidos
          </label>

          <ContenidoRemoto consulta={usuarios} mensajeCarga="Cargando usuarios..." que="los usuarios" compacto>
            {(lista) => {
              const visibles = filtrarUsuarios(lista, filtros)
              if (visibles.length === 0) {
                return (
                  <p className="tarjeta texto-suave" data-cy="sin-usuarios">
                    Ningún usuario coincide con la búsqueda.
                  </p>
                )
              }
              return (
                <ul className="space-y-2" data-cy="lista-usuarios">
                  {visibles.map((u) => (
                    <li key={u.id}>
                      <NavLink
                        to={`/usuarios/${u.id}`}
                        className={({ isActive }) =>
                          `tarjeta flex items-center gap-3 p-3 transition hover:border-marca-400 ${
                            isActive ? 'border-marca-600 ring-1 ring-marca-600 dark:border-marca-400 dark:ring-marca-400' : ''
                          }`
                        }
                        data-cy="usuario"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marca-100 text-sm font-bold text-marca-800 dark:bg-marca-900 dark:text-marca-100"
                          aria-hidden="true"
                        >
                          {iniciales(u.nombre)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{u.nombre}</span>
                          <span className="texto-suave block">{TIPOS_USUARIO[u.tipo] ?? u.tipo}</span>
                        </span>
                        <span className="flex flex-col items-end gap-1">
                          <span className="insignia bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {u.prestamosActivos} {u.prestamosActivos === 1 ? 'libro' : 'libros'}
                          </span>
                          {u.prestamosVencidos > 0 && (
                            <span className="insignia bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200">
                              {u.prestamosVencidos} {u.prestamosVencidos === 1 ? 'vencido' : 'vencidos'}
                            </span>
                          )}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )
            }}
          </ContenidoRemoto>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
