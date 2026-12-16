import Cargando from './Cargando'
import MensajeError from './MensajeError'
import AvisoDatos from './AvisoDatos'

// Muestra el estado de una consulta REST (resultado de useApi) de forma consistente en todas las vistas:
//  - cargando sin datos      → indicador de carga
//  - error sin datos         → mensaje de error con Reintentar
//  - con datos               → aviso de vigencia ("Actualizado...", o el aviso si falló una actualización)
//                              y el contenido, que se recibe como función: children(datos)
// "avisoSoloConError" oculta la línea "Actualizado..." y solo muestra el aviso cuando hay un problema.
export default function ContenidoRemoto({
  consulta,
  mensajeCarga,
  tarjetas = 0,
  que,
  compacto = false,
  avisoSoloConError = false,
  children,
}) {
  const { datos, cargando, error, reintentar, fecha, origen, actualizando } = consulta

  if (cargando) return <Cargando mensaje={mensajeCarga} tarjetas={tarjetas} />
  if (error && !datos) return <MensajeError error={error} onReintentar={reintentar} compacto={compacto} />

  return (
    <>
      {(!avisoSoloConError || error) && (
        <AvisoDatos
          fecha={fecha}
          origen={origen}
          error={error}
          actualizando={actualizando}
          onReintentar={reintentar}
          que={que}
        />
      )}
      {children(datos)}
    </>
  )
}
