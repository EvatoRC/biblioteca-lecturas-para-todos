// Barra con las copias prestadas y disponibles de un libro
export default function BarraCopias({ copias }) {
  const { totales, prestadas, disponibles } = copias
  const porcentaje = totales > 0 ? Math.round((prestadas / totales) * 100) : 0
  return (
    <div data-cy="copias">
      <div className="flex justify-between text-sm">
        <span
          className={`font-semibold ${prestadas === 0 ? 'text-slate-500 dark:text-slate-400' : 'text-amber-700 dark:text-amber-300'}`}
          data-cy="copias-prestadas"
        >
          {prestadas} {prestadas === 1 ? 'prestada' : 'prestadas'}
        </span>
        <span
          className={`font-semibold ${disponibles === 0 ? 'text-rose-700 dark:text-rose-300' : 'text-marca-700 dark:text-marca-300'}`}
          data-cy="copias-disponibles"
        >
          {disponibles === 0 ? 'Sin copias disponibles' : `${disponibles} ${disponibles === 1 ? 'disponible' : 'disponibles'}`}
        </span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-marca-100 dark:bg-slate-700"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totales}
        aria-valuenow={prestadas}
        aria-label={`${prestadas} de ${totales} copias prestadas`}
      >
        <div className="h-full rounded-full bg-amber-500" style={{ width: `${porcentaje}%` }} />
      </div>
      <p className="texto-suave mt-1">{totales} copias en total</p>
    </div>
  )
}
