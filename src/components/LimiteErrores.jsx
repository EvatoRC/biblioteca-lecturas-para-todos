import { Component } from 'react'
import { Link, useLocation } from 'react-router'

// Límite de errores (Error Boundary): si un componente falla al renderizar, en vez de dejar
// la página en blanco se muestra un mensaje con opciones para seguir.
// React solo permite crearlos como componentes de clase.
export class LimiteGeneral extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Error al mostrar la vista:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children

    // Límite general (fuera del Layout): no hay menú disponible, así que se ofrece recargar
    if (this.props.general) {
      return (
        <main className="mx-auto max-w-3xl px-4 py-10">
          <section className="caja-error space-y-3" role="alert" data-cy="error-general">
            <h1 className="font-titulo text-2xl font-bold">⚠️ Algo salió mal</h1>
            <p>Recarga la página para continuar. Tus preferencias están guardadas en este navegador.</p>
            <button className="btn" onClick={() => (this.props.onRecargar ?? (() => window.location.reload()))()}>
              🔄 Recargar la página
            </button>
          </section>
        </main>
      )
    }

    return (
      <section className="caja-error space-y-3" role="alert" data-cy="error-vista">
        <h2 className="font-titulo text-2xl font-bold">⚠️ Algo salió mal al mostrar esta sección</h2>
        <p>El resto de la aplicación sigue funcionando. Puedes intentar de nuevo o volver al inicio.</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn" onClick={() => this.setState({ error: null })}>
            🔄 Reintentar
          </button>
          <Link className="btn-secundario" to="/">
            Volver al inicio
          </Link>
        </div>
      </section>
    )
  }
}

// Límite por sección (dentro del Layout). La ruta actual se usa como key: al navegar a otra
// sección (con el menú o "Volver al inicio"), el límite parte de cero y el error desaparece.
export default function LimiteErrores({ children }) {
  const { pathname } = useLocation()
  return <LimiteGeneral key={pathname}>{children}</LimiteGeneral>
}
