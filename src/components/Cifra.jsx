// Tarjeta con una cifra destacada (resumen de la biblioteca)
export default function Cifra({ valor, etiqueta, detalle, alerta = false, dataCy }) {
  return (
    <div className="tarjeta" data-cy={dataCy}>
      <p
        className={`font-titulo text-3xl font-bold ${alerta ? 'text-rose-700 dark:text-rose-300' : 'text-marca-700 dark:text-marca-300'}`}
      >
        {valor}
      </p>
      <p className="font-semibold">{etiqueta}</p>
      {detalle && <p className="texto-suave">{detalle}</p>}
    </div>
  )
}
