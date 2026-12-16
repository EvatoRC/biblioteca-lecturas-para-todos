// Contenido de /usuarios cuando todavía no se elige a nadie
export default function SinUsuarioSeleccionado() {
  return (
    <div className="tarjeta border-dashed py-12 text-center text-slate-500 dark:text-slate-400" data-cy="sin-seleccion">
      <p className="text-4xl" aria-hidden="true">
        👈
      </p>
      <p className="mt-2">Selecciona un usuario para ver sus libros prestados.</p>
    </div>
  )
}
