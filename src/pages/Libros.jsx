import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useApi } from '../hooks/useApi'
import { useConsultaVigente } from '../hooks/useConsultaVigente'
import { useTitulo } from '../hooks/useTitulo'
import { urls } from '../services/api'
import { LIBROS_POR_GENERO } from '../graphql/consultas'
import {
  alternarSoloDisponibles,
  cambiarBusquedaLibro,
  limpiarFiltrosLibros,
  seleccionarFiltros,
  seleccionarGenero,
} from '../store/filtrosSlice'
import { filtrarLibros } from '../utils/filtros'
import ContenidoRemoto from '../components/ContenidoRemoto'
import TarjetaLibro from '../components/TarjetaLibro'

// Libros por género: los géneros llegan por REST y los libros del género elegido por GraphQL.
// El género elegido y los filtros viven en Redux, así se conservan al ir a un detalle y volver.
export default function Libros() {
  useTitulo('Libros por género')
  const dispatch = useDispatch()
  const filtros = useSelector(seleccionarFiltros)
  const generos = useApi(urls.generos())

  // Género que se muestra: el elegido, o el primero de la lista si aún no se elige ninguno
  // (o si el elegido ya no existe en el catálogo). Hasta tener la lista de géneros no se consulta GraphQL.
  const lista = generos.datos ?? []
  const genero = lista.some((g) => g.id === filtros.generoSeleccionado) ? filtros.generoSeleccionado : lista[0]?.id

  // Se deja registrado en Redux el género que realmente se muestra. Así, al ir al detalle de un libro
  // y volver con "← Volver a Novela", Redux ya tiene ese género y la búsqueda no se borra.
  useEffect(() => {
    if (genero && genero !== filtros.generoSeleccionado) dispatch(seleccionarGenero(genero))
  }, [genero, filtros.generoSeleccionado, dispatch])

  const libros = useConsultaVigente(LIBROS_POR_GENERO, {
    variables: { genero },
    extraer: (data) => data.librosPorGenero,
    omitir: !genero,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="titulo-pagina">Libros por género</h1>
        <p className="texto-suave mt-1">Se muestran hasta 10 libros por género, con sus copias y quién las tiene.</p>
      </div>

      <ContenidoRemoto consulta={generos} mensajeCarga="Cargando géneros..." que="los géneros" compacto avisoSoloConError>
        {(listaGeneros) => (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Géneros literarios" data-cy="filtro-generos">
            {listaGeneros.map((g) => {
              const activo = g.id === genero
              return (
                <button
                  key={g.id}
                  className={`chip ${activo ? 'chip-activo' : ''}`}
                  aria-pressed={activo}
                  onClick={() => dispatch(seleccionarGenero(g.id))}
                  data-cy={`genero-${g.id}`}
                >
                  {g.nombre}
                  <span className={`text-xs ${activo ? 'text-marca-100' : 'text-slate-400'}`}>{g.totalLibros}</span>
                </button>
              )
            })}
          </div>
        )}
      </ContenidoRemoto>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="sm:max-w-md sm:flex-1">
          <span className="sr-only">Buscar en este género</span>
          <input
            type="search"
            className="campo"
            placeholder="Buscar por título, autor o ISBN"
            value={filtros.busquedaLibro}
            onChange={(e) => dispatch(cambiarBusquedaLibro(e.target.value))}
            data-cy="buscar-libro"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-marca-600"
            checked={filtros.soloDisponibles}
            onChange={() => dispatch(alternarSoloDisponibles())}
            data-cy="solo-disponibles"
          />
          Solo con copias disponibles
        </label>
      </div>

      {/* Los libros se muestran cuando ya se sabe qué género consultar */}
      {genero && (
        <ContenidoRemoto consulta={libros} mensajeCarga="Cargando libros..." tarjetas={6} que="los libros">
          {(resultado) => {
            const visibles = filtrarLibros(resultado.libros, filtros)
            const hayFiltros = filtros.busquedaLibro.trim() !== '' || filtros.soloDisponibles
            return (
              <section aria-labelledby="titulo-genero">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id="titulo-genero" className="subtitulo" data-cy="titulo-genero">
                    {resultado.genero.nombre}
                  </h2>
                  <p className="texto-suave" data-cy="conteo-libros">
                    {resultado.total > resultado.libros.length
                      ? `Mostrando ${resultado.libros.length} de ${resultado.total} libros (máximo 10 por género)`
                      : `${resultado.total} ${resultado.total === 1 ? 'libro' : 'libros'}`}
                    {hayFiltros && ` · ${visibles.length} con los filtros aplicados`}
                  </p>
                </div>

                {visibles.length === 0 ? (
                  <div className="tarjeta text-center" data-cy="sin-resultados">
                    <p>Ningún libro de este género coincide con los filtros.</p>
                    <button className="btn-secundario mt-3" onClick={() => dispatch(limpiarFiltrosLibros())}>
                      Limpiar filtros
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-cy="lista-libros">
                    {visibles.map((libro) => (
                      <TarjetaLibro key={libro.isbn} libro={libro} />
                    ))}
                  </div>
              )}
            </section>
          )
        }}
      </ContenidoRemoto>
      )}
    </div>
  )
}
