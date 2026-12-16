import { Link, useParams } from 'react-router'
import { useConsultaVigente } from '../hooks/useConsultaVigente'
import { useTitulo } from '../hooks/useTitulo'
import { DETALLE_USUARIO } from '../graphql/consultas'
import { TIPOS_USUARIO, formatoFecha, iniciales } from '../utils/formato'
import { separarPrestamos } from '../utils/filtros'
import ContenidoRemoto from '../components/ContenidoRemoto'
import MensajeError from '../components/MensajeError'
import TablaPrestamos from '../components/TablaPrestamos'

const NO_ENCONTRADO = { tipo: 'no-encontrado', message: 'No existe un usuario con ese identificador' }

// Detalle de un usuario (GraphQL): sus datos y sus libros prestados con fechas de préstamo y devolución
export default function DetalleUsuario() {
  const { idUsuario } = useParams()
  const consulta = useConsultaVigente(DETALLE_USUARIO, { variables: { id: idUsuario }, extraer: (data) => data.usuario })
  useTitulo(consulta.datos?.nombre ?? 'Usuario')

  return (
    <ContenidoRemoto consulta={consulta} mensajeCarga="Cargando préstamos..." que="los préstamos" compacto>
      {(usuario) => {
        if (usuario === null) return <MensajeError error={NO_ENCONTRADO} compacto />
        const { vigentes, devueltos } = separarPrestamos(usuario.prestamos)
        const vencidos = vigentes.filter((p) => p.estado === 'vencido').length
        return (
          <div className="space-y-6" data-cy="detalle-usuario">
            {/* En pantallas chicas la lista se oculta al elegir un usuario (ver Usuarios.jsx): este enlace vuelve a ella */}
            <Link to="/usuarios" className="enlace text-sm lg:hidden" data-cy="volver-usuarios">
              ← Todos los usuarios
            </Link>
            <section className="tarjeta flex flex-col gap-4 sm:flex-row sm:items-center">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-marca-600 text-lg font-bold text-white"
                aria-hidden="true"
              >
                {iniciales(usuario.nombre)}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="subtitulo text-2xl" data-cy="nombre-usuario">
                  {usuario.nombre}
                </h2>
                <p className="texto-suave break-all">{usuario.email}</p>
                <p className="texto-suave">
                  {TIPOS_USUARIO[usuario.tipo] ?? usuario.tipo} · socio desde {formatoFecha(usuario.fechaRegistro)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="insignia bg-marca-100 text-marca-800 dark:bg-marca-900 dark:text-marca-100" data-cy="total-vigentes">
                  {vigentes.length} {vigentes.length === 1 ? 'libro prestado' : 'libros prestados'}
                </span>
                {vencidos > 0 && (
                  <span className="insignia bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200" data-cy="total-vencidos">
                    {vencidos} {vencidos === 1 ? 'vencido' : 'vencidos'}
                  </span>
                )}
              </div>
            </section>

            <section aria-labelledby="titulo-prestados">
              <h3 id="titulo-prestados" className="subtitulo mb-3 text-lg">
                Libros prestados
              </h3>
              <TablaPrestamos prestamos={vigentes} ver="libro" vacio="No tiene libros prestados en este momento." dataCy="prestamos-vigentes" />
            </section>

            <section aria-labelledby="titulo-devueltos">
              <h3 id="titulo-devueltos" className="subtitulo mb-3 text-lg">
                Historial de devoluciones
              </h3>
              <TablaPrestamos prestamos={devueltos} ver="libro" vacio="Aún no ha devuelto libros." dataCy="historial" />
            </section>
          </div>
        )
      }}
    </ContenidoRemoto>
  )
}
