// Configuración de Jest
export default {
  // Jsdom simula el navegador (document, window, localStorage).
  // La versión "fixed" mantiene fetch, Request y Response nativos de Node, que MSW necesita.
  testEnvironment: 'jest-fixed-jsdom',

  // Se ejecuta antes de cada archivo de pruebas: jest-dom, servidor MSW y limpieza entre tests
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],

  // Los .css no se prueban: se reemplazan por un objeto vacío
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/test/estiloVacio.js',
  },

  // Babel transforma también los .mjs (algunas dependencias solo vienen en ese formato)
  transform: {
    '\\.(js|jsx|mjs)$': 'babel-jest',
  },

  // Paquetes que solo se publican como módulos ES (react-router y dependencias de MSW):
  // se pasan por Babel; el resto de node_modules se usa tal cual
  transformIgnorePatterns: ['/node_modules/(?!(react-router|rettime|until-async|@open-draft/deferred-promise|@remix-run/route-pattern|cookie-es)/)'],

  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],

  // Cobertura: TODO src/, incluido el backend simulado (src/mocks).
  // Solo quedan fuera archivos que no se pueden ejecutar en Node o que son parte de las pruebas:
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx', // Solo conecta piezas y usa import.meta.env de Vite; la lógica está en arranque.jsx (probado)
    '!src/mocks/browser.js', // Service worker del navegador (msw/browser), no existe en Node; en Jest se usa server.js
    '!src/test/**', // Utilidades de las pruebas (no son código de la aplicación)
    '!src/setupTests.js', // Configuración de las pruebas
  ],
  coverageReporters: ['text', 'html'],

  // Si la cobertura baja del 90% en alguno de estos aspectos, "npm test -- --coverage" falla
  coverageThreshold: {
    global: { statements: 90, functions: 90, lines: 90, branches: 90 },
  },
}
