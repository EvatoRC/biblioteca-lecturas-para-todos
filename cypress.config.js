import { defineConfig } from 'cypress'
import fs from 'node:fs'
import path from 'node:path'
import libCoverage from 'istanbul-lib-coverage'

// Carpeta donde se acumula la cobertura E2E (la lee "nyc report", ver .nycrc.json)
const CARPETA = '.nyc_output'
const ARCHIVO = path.join(CARPETA, 'out.json')

// Configuración de Cypress (pruebas E2E).
// Las pruebas se ejecutan contra el servidor de Vite en modo "e2e" (npm run test:e2e), con el código
// instrumentado para medir cobertura. Las APIs REST y GraphQL las responde Cypress (cy.backendDePrueba).
export default defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:5173', // Así cy.visit('/#/libros') no repite el dominio
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    screenshotOnRunFailure: true, // Si una prueba falla, guarda una captura en cypress/screenshots

    setupNodeEvents(on) {
      // Al empezar una ejecución, se borra la cobertura de la ejecución anterior
      on('before:run', () => {
        fs.rmSync(CARPETA, { recursive: true, force: true })
      })

      on('task', {
        // Suma los contadores recibidos a los ya guardados
        guardarCobertura(lista) {
          const mapa = libCoverage.createCoverageMap(
            fs.existsSync(ARCHIVO) ? JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')) : {}
          )
          for (const cobertura of lista) mapa.merge(cobertura)
          fs.mkdirSync(CARPETA, { recursive: true })
          fs.writeFileSync(ARCHIVO, JSON.stringify(mapa.toJSON()))
          return null // Cypress exige que una tarea devuelva algo distinto de undefined
        },
      })
    },
  },
})
