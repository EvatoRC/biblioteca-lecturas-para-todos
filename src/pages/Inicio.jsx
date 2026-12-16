import { Link } from 'react-router'
import { useDispatch } from 'react-redux'
import { useApi } from '../hooks/useApi'
import { useTitulo } from '../hooks/useTitulo'
import { urls } from '../services/api'
import { seleccionarGenero } from '../store/filtrosSlice'
import ContenidoRemoto from '../components/ContenidoRemoto'
import Cifra from '../components/Cifra'

// Portada: cifras generales y accesos por género (ambos vía API REST)
export default function Inicio() {
  useTitulo('')
  const dispatch = useDispatch()
  const resumen = useApi(urls.resumen())
  const generos = useApi(urls.generos())

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-marca-700 to-marca-900 p-8 text-white shadow-lg">
        <h1 className="font-titulo text-3xl font-bold sm:text-4xl">Biblioteca comunitaria Lecturas para Todos</h1>
        <p className="mt-2 max-w-2xl text-marca-100">
          Consulta qué libros hay en cada género, cuántas copias quedan disponibles y quién tiene cada préstamo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/libros" className="btn bg-white text-marca-800 hover:bg-marca-50" data-cy="ir-libros">
            📖 Explorar libros por género
          </Link>
          <Link to="/usuarios" className="btn border border-white/40 bg-transparent hover:bg-white/10" data-cy="ir-usuarios">
            👥 Ver usuarios y préstamos
          </Link>
        </div>
      </section>

      <section aria-labelledby="titulo-resumen">
        <h2 id="titulo-resumen" className="subtitulo mb-4">
          La biblioteca hoy
        </h2>
        <ContenidoRemoto consulta={resumen} mensajeCarga="Cargando resumen..." que="el resumen" compacto>
          {(r) => (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" data-cy="resumen">
              <Cifra valor={r.totalLibros} etiqueta="Títulos" detalle={`${r.totalCopias} copias en total`} dataCy="cifra-libros" />
              <Cifra
                valor={r.copiasDisponibles}
                etiqueta="Copias disponibles"
                detalle={`${r.copiasPrestadas} prestadas ahora`}
                dataCy="cifra-disponibles"
              />
              <Cifra valor={r.totalUsuarios} etiqueta="Usuarios" detalle={`${r.prestamosActivos} préstamos vigentes`} dataCy="cifra-usuarios" />
              <Cifra
                valor={r.prestamosVencidos}
                etiqueta="Préstamos vencidos"
                detalle="pasaron su fecha de devolución"
                alerta={r.prestamosVencidos > 0}
                dataCy="cifra-vencidos"
              />
            </div>
          )}
        </ContenidoRemoto>
      </section>

      <section aria-labelledby="titulo-generos">
        <h2 id="titulo-generos" className="subtitulo mb-4">
          Géneros literarios
        </h2>
        <ContenidoRemoto consulta={generos} mensajeCarga="Cargando géneros..." tarjetas={3} que="los géneros" compacto avisoSoloConError>
          {(lista) => (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-cy="lista-generos">
              {lista.map((g) => (
                <li key={g.id}>
                  <Link
                    to="/libros"
                    onClick={() => dispatch(seleccionarGenero(g.id))}
                    className="tarjeta block transition hover:-translate-y-0.5 hover:border-marca-400 hover:shadow-md"
                    data-cy="tarjeta-genero"
                  >
                    <p className="subtitulo">{g.nombre}</p>
                    <p className="texto-suave">
                      {g.totalLibros} {g.totalLibros === 1 ? 'título' : 'títulos'} · {g.copiasDisponibles} copias disponibles
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ContenidoRemoto>
      </section>
    </div>
  )
}
