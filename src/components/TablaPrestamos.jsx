import { Link } from 'react-router'
import EstadoPrestamo from './EstadoPrestamo'
import { formatoFecha, formatoIsbn } from '../utils/formato'

// Tabla de préstamos. "ver" indica qué columna principal se muestra:
//  - 'libro'   → título, autor e ISBN (en el detalle de un usuario)
//  - 'usuario' → nombre de la persona (en el detalle de un libro)
// En pantallas chicas la tabla mantiene un ancho mínimo legible y se desplaza horizontalmente.
export default function TablaPrestamos({ prestamos, ver, vacio = 'No hay préstamos.', dataCy = 'tabla-prestamos' }) {
  if (prestamos.length === 0) return <p className="texto-suave">{vacio}</p>

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full min-w-[640px] divide-y divide-slate-200 bg-white text-left text-sm dark:divide-slate-700 dark:bg-slate-900" data-cy={dataCy}>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-3">
              {ver === 'libro' ? 'Libro' : 'Usuario'}
            </th>
            <th scope="col" className="px-4 py-3">
              Préstamo
            </th>
            <th scope="col" className="px-4 py-3">
              Devolución
            </th>
            <th scope="col" className="px-4 py-3">
              Estado
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {prestamos.map((p) => (
            <tr key={p.id} data-cy="fila-prestamo">
              <td className="px-4 py-3">
                {ver === 'libro' ? (
                  <>
                    <Link to={`/libros/${p.libro.isbn}`} className="enlace">
                      {p.libro.titulo}
                    </Link>
                    <div className="texto-suave">{p.libro.autor}</div>
                    <div className="texto-suave font-mono text-xs">ISBN {formatoIsbn(p.libro.isbn)}</div>
                  </>
                ) : (
                  <Link to={`/usuarios/${p.usuario.id}`} className="enlace">
                    {p.usuario.nombre}
                  </Link>
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-3">{formatoFecha(p.fechaPrestamo)}</td>
              <td className="whitespace-nowrap px-4 py-3">
                {p.fechaDevuelto ? (
                  <>
                    {formatoFecha(p.fechaDevuelto)}
                    <div className="texto-suave text-xs">devuelto</div>
                  </>
                ) : (
                  <>
                    {formatoFecha(p.fechaDevolucionPrevista)}
                    <div className="texto-suave text-xs">fecha límite</div>
                  </>
                )}
              </td>
              <td className="px-4 py-3">
                <EstadoPrestamo estado={p.estado} diasRestantes={p.diasRestantes} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
