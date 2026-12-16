// Configuración del backend simulado.
export const configMock = {
  // Retraso de cada respuesta: en el navegador, para que se vean los indicadores de carga.
  // En las pruebas (Jest) se deja en 0 para que corran rápido (ver src/setupTests.js).
  retrasoMs: 600,
  // Fecha "de hoy" con la que el servidor calcula si un préstamo está vencido.
  // Es una función para poder fijarla en las pruebas y que los resultados no cambien según el día.
  hoy: () => new Date(),
}
