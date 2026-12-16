import { Link } from 'react-router'
import { useTitulo } from '../hooks/useTitulo'

export default function NoEncontrada() {
  useTitulo('Página no encontrada')
  return (
    <section className="py-16 text-center" data-cy="no-encontrada">
      <h1 className="font-titulo text-6xl font-bold text-marca-700 dark:text-marca-300">404</h1>
      <p className="mb-6 mt-2 text-slate-600 dark:text-slate-300">La página que buscas no existe.</p>
      <Link to="/" className="btn">
        Volver al inicio
      </Link>
    </section>
  )
}
