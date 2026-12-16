import { Link, useParams } from 'react-router'
import { useDispatch } from 'react-redux'
import { useConsultaVigente } from '../hooks/useConsultaVigente'
import { useTitulo } from '../hooks/useTitulo'
import { DETALLE_LIBRO } from '../graphql/consultas'
import { seleccionarGenero } from '../store/filtrosSlice'
import { formatoIsbn } from '../utils/formato'
import ContenidoRemoto from '../components/ContenidoRemoto'
import MensajeError from '../components/MensajeError'
import BarraCopias from '../components/BarraCopias'
import TablaPrestamos from '../components/TablaPrestamos'

const NO_ENCONTRADO = { tipo: 'no-encontrado', message: 'No existe un libro con ese ISBN' }

// Detalle de un libro (GraphQL): copias, quiénes lo tienen ahora y préstamos anteriores
export default function DetalleLibro() {
  const { isbn } = useParams()
  const dispatch = useDispatch()
  const consulta = useConsultaVigente(DETALLE_LIBRO, { variables: { isbn }, extraer: (data) => data.libro })
  useTitulo(consulta.datos?.titulo ?? 'Libro')

  return (
    <ContenidoRemoto consulta={consulta} mensajeCarga="Cargando libro..." que="el libro">
      {(libro) =>
        libro === null ? (
          <MensajeError error={NO_ENCONTRADO} />
        ) : (
          <div className="space-y-8">
            <Link to="/libros" className="enlace text-sm" onClick={() => dispatch(seleccionarGenero(libro.genero.id))} data-cy="volver-genero">
              ← Volver a {libro.genero.nombre}
            </Link>

            <section className="grid gap-6 md:grid-cols-[1fr_300px]" data-cy="cabecera-libro">
              <div>
                <span className="insignia bg-marca-100 text-marca-800 dark:bg-marca-900 dark:text-marca-100">{libro.genero.nombre}</span>
                <h1 className="titulo-pagina mt-2">{libro.titulo}</h1>
                <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">
                  {libro.autor} · {libro.anio}
                </p>
                <p className="texto-suave mt-1 font-mono">ISBN {formatoIsbn(libro.isbn)}</p>
              </div>
              <div className="tarjeta">
                <BarraCopias copias={libro.copias} />
              </div>
            </section>

            <section aria-labelledby="titulo-vigentes">
              <h2 id="titulo-vigentes" className="subtitulo mb-3">
                Préstamos vigentes ({libro.prestamosVigentes.length})
              </h2>
              <TablaPrestamos
                prestamos={libro.prestamosVigentes}
                ver="usuario"
                vacio="Todas las copias están en la biblioteca."
                dataCy="prestamos-vigentes"
              />
            </section>

            <section aria-labelledby="titulo-historial">
              <h2 id="titulo-historial" className="subtitulo mb-3">
                Préstamos anteriores ({libro.historial.length})
              </h2>
              <TablaPrestamos prestamos={libro.historial} ver="usuario" vacio="Este libro aún no tiene préstamos devueltos." dataCy="historial" />
            </section>
          </div>
        )
      }
    </ContenidoRemoto>
  )
}
