import { ESTADOS_PRESTAMO, textoPlazo } from '../utils/formato'

// Insignia con el estado de un préstamo: "Al día · quedan 5 días", "Vencido · 3 días de atraso" o "Devuelto"
export default function EstadoPrestamo({ estado, diasRestantes }) {
  const { nombre, clases } = ESTADOS_PRESTAMO[estado] ?? ESTADOS_PRESTAMO.activo
  const plazo = textoPlazo(diasRestantes)
  return (
    <span className={`insignia whitespace-nowrap ${clases}`} data-cy="estado-prestamo">
      {nombre}
      {plazo && ` · ${plazo}`}
    </span>
  )
}
