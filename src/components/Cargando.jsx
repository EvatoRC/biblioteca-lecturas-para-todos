// Indicador de carga: un mensaje con spinner y tarjetas "esqueleto" del tamaño aproximado del contenido
export default function Cargando({ mensaje = 'Cargando...', tarjetas = 0 }) {
  return (
    <div aria-live="polite" aria-busy="true" data-cy="cargando">
      <p className="mb-4 flex items-center gap-3 text-slate-600 dark:text-slate-300">
        <span className="spinner" /> {mensaje}
      </p>
      {tarjetas > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: tarjetas }).map((_, i) => (
            <div key={i} className="tarjeta h-36 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      )}
    </div>
  )
}
