import { useEffect } from 'react'
import { useQuery } from '@apollo/client/react'
import { FRESCO } from '../services/api'
import { errorGraphQL } from '../graphql/errores'

// UseQuery de Apollo + la misma política de vigencia que la parte REST:
//  - Apollo guarda la respuesta en su caché; al volver a la vista no se repite la consulta.
//  - "extraer" saca de la respuesta el objeto que usa la vista (ej: data.libro).
//    Ese objeto trae "consultadoEn": la hora en que el servidor entregó los datos.
//  - Si al entrar los datos tienen más de 5 min, o la vista sigue abierta cuando los cumplen,
//    se vuelve a consultar (refetch) mostrando mientras tanto los datos anteriores.
// Devuelve la misma forma que useApi (datos, fecha, cargando, error, reintentar...), así
// ContenidoRemoto muestra igual una consulta REST y una GraphQL.
// Con omitir: true no se consulta (ej: todavía falta un dato para armar las variables).
export function useConsultaVigente(consulta, { variables, extraer, omitir = false }) {
  const { data, loading, error, refetch } = useQuery(consulta, {
    variables,
    skip: omitir,
    notifyOnNetworkStatusChange: true, // Para saber cuándo se está reconsultando
  })
  // Undefined = todavía no hay respuesta · null = el servidor respondió que no existe
  const datos = data ? extraer(data) : undefined
  const fecha = datos?.consultadoEn ? Date.parse(datos.consultadoEn) : null

  useEffect(() => {
    // Sin datos, consultando o con error no se programa nada (con error se espera "Reintentar")
    if (!fecha || loading || error) return
    const restante = fecha + FRESCO - Date.now()
    const temporizador = setTimeout(() => {
      refetch().catch(() => {}) // El error queda en "error" de useQuery y se muestra en la vista
    }, Math.max(restante, 0))
    return () => clearTimeout(temporizador)
  }, [fecha, loading, error, refetch])

  return {
    datos,
    fecha,
    origen: 'api',
    error: error ? errorGraphQL(error) : null,
    cargando: loading && !data,
    actualizando: loading && !!data,
    reintentar: () => refetch().catch(() => {}),
  }
}
