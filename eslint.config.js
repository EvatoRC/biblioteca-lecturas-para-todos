import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'coverage-e2e', '.nyc_output', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  // Reglas propias del proyecto (además de las recomendadas).
  // Nivel: "off" = apagada, "warn" = advertencia (amarillo), "error" = error (rojo)
  {
    files: ['**/*.{js,jsx}'],
    rules: {
      eqeqeq: ['error', 'always'], // Usar === y !== (evita conversiones de tipo inesperadas)
      'no-var': 'error', // Solo let y const
      'prefer-const': 'error', // Const si la variable no se vuelve a asignar
      curly: ['error', 'multi-line'], // Llaves obligatorias en if/else de varias líneas
      'no-console': ['warn', { allow: ['error'] }], // Avisa si queda un console.log olvidado
      'no-alert': 'error', // Nada de alert(): los mensajes van en la interfaz
      // Comentarios con mayúscula inicial (el ejemplo de la guía). Los comentarios seguidos
      // de un mismo bloque no se revisan, para no exigir mayúscula en cada línea.
      'capitalized-comments': ['warn', 'always', { ignoreConsecutiveComments: true, ignorePattern: 'eslint|global' }],
    },
  },
  // Pruebas: funciones globales de Jest (describe, test, expect, jest...)
  {
    files: ['src/__tests__/**', 'src/test/**', 'src/setupTests.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  // Pruebas E2E: funciones globales de Cypress (cy, Cypress) y de Mocha (describe, it, beforeEach)
  {
    files: ['cypress/**/*.js'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.mocha, cy: 'readonly', Cypress: 'readonly', expect: 'readonly' },
    },
  },
  // Archivos de configuración que corren en Node
  {
    files: ['babel.config.cjs', 'jest.config.js', 'cypress.config.js'],
    languageOptions: { globals: globals.node },
  },
])
