import { Link } from 'react-router'
import BarraCopias from './BarraCopias'
import { formatoIsbn } from '../utils/formato'

// Tarjeta de un libro en el listado por género: datos, copias y quién tiene las copias prestadas
export default function TarjetaLibro({ libro }) {
  const { isbn, titulo, autor, anio, copias, prestamosVigentes } = libro
  return (
    <article className="tarjeta flex flex-col gap-4" data-cy="tarjeta-libro">
      <div>
        <h3 className="subtitulo text-lg leading-snug">
          <Link to={`/libros/${isbn}`} className="hover:underline" data-cy="enlace-libro">
            {titulo}
          </Link>
        </h3>
        <p className="text-slate-600 dark:text-slate-300">
          {autor} · {anio}
        </p>
        <p className="texto-suave font-mono" data-cy="isbn">
          ISBN {formatoIsbn(isbn)}
        </p>
      </div>

      <BarraCopias copias={copias} />

      <div className="mt-auto">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Lo tienen prestado
        </p>
        {prestamosVigentes.length === 0 ? (
          <p className="texto-suave">Nadie por ahora.</p>
        ) : (
          <ul className="flex flex-wrap gap-2" data-cy="lectores">
            {prestamosVigentes.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/usuarios/${p.usuario.id}`}
                  className={`insignia hover:underline ${
                    p.estado === 'vencido'
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200'
                      : 'bg-marca-100 text-marca-800 dark:bg-marca-900 dark:text-marca-100'
                  }`}
                  title={p.estado === 'vencido' ? 'Préstamo vencido' : 'Préstamo al día'}
                >
                  {p.usuario.nombre}
                  {p.estado === 'vencido' && ' ⏰'}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
