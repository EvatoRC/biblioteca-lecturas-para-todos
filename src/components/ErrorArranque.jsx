// Pantalla que se muestra si el backend simulado (MSW) no logra iniciar.
// Sin él la aplicación no tiene de dónde sacar datos, así que no se monta a medias.
export default function ErrorArranque({ error, onReintentar = () => window.location.reload() }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <section className="caja-error space-y-3" role="alert" data-cy="error-arranque">
        <h1 className="font-titulo text-2xl font-bold">No pudimos iniciar el servicio de datos</h1>
        <p>
          Esta aplicación obtiene sus datos de un servicio que funciona dentro del navegador (service worker). No se
          pudo activar después de varios intentos.
        </p>
        <p>Algunas causas posibles:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>El navegador está en modo privado y bloquea los service workers.</li>
          <li>La página se abrió como archivo (file://) en vez de servirse con npm run dev o desde GitHub Pages.</li>
          <li>El navegador es muy antiguo y no admite service workers.</li>
        </ul>
        <button className="btn" onClick={onReintentar}>
          🔄 Reintentar
        </button>
        {error && (
          <details className="text-sm">
            <summary className="cursor-pointer">Detalle técnico</summary>
            <code>{error.message}</code>
          </details>
        )}
      </section>
    </main>
  )
}
