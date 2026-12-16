import { Link } from 'react-router'

// Texto claro según el tipo de error (sirve para errores REST y GraphQL)
const textos = {
  'no-encontrado': {
    titulo: 'No encontramos lo que buscas',
    ayuda: 'Puede que el enlace esté mal escrito o que ya no exista.',
  },
  servidor: {
    titulo: 'El servicio tuvo un problema',
    ayuda: 'No es un error tuyo. Intenta de nuevo en unos segundos.',
  },
  formato: {
    titulo: 'No pudimos leer la respuesta del servidor',
    ayuda: 'La conexión funciona, pero los datos recibidos llegaron dañados o incompletos. Reintenta en unos segundos.',
  },
  timeout: {
    titulo: 'La respuesta está tardando demasiado',
    ayuda: 'El servidor no respondió a tiempo. Vuelve a intentarlo.',
  },
  red: {
    titulo: 'Sin conexión con el servidor',
    ayuda: 'Revisa tu conexión a internet y vuelve a intentarlo.',
  },
  solicitud: {
    titulo: 'La solicitud no es válida',
    ayuda: 'Vuelve al inicio e intenta navegar desde el menú.',
  },
}

export default function MensajeError({ error, onReintentar, compacto = false }) {
  const texto = textos[error?.tipo] || textos.servidor
  // En un 404 no muestro "Reintentar": repetir la misma petición no cambia nada
  const puedeReintentar = onReintentar && error?.tipo !== 'no-encontrado'

  return (
    <div className={`caja-error ${compacto ? 'p-4' : ''}`} role="alert" data-cy="mensaje-error">
      <h2 className={`font-titulo font-bold ${compacto ? 'text-lg' : 'text-2xl'}`}>⚠️ {texto.titulo}</h2>
      <p className="mt-2 font-mono text-sm opacity-80">
        {error?.message}
        {error?.status && <span className="insignia ml-2 bg-rose-200 text-rose-900">Código {error.status}</span>}
      </p>
      <p className="mt-2">{texto.ayuda}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {puedeReintentar && (
          <button className="btn" data-cy="reintentar" onClick={onReintentar}>
            🔄 Reintentar
          </button>
        )}
        {!compacto && (
          <Link className="btn-secundario" to="/">
            Volver al inicio
          </Link>
        )}
      </div>
    </div>
  )
}
