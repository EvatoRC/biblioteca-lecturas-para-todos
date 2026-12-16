import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import istanbul from 'vite-plugin-istanbul'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Solo con "vite --mode e2e" (npm run test:e2e): instrumenta el código para medir qué partes
    // ejecutan las pruebas de Cypress (cobertura E2E). En npm run dev y en el build no se usa.
    mode === 'e2e' &&
      istanbul({
        include: 'src/*',
        // El backend simulado no se mide: en las pruebas E2E las respuestas las da Cypress
        exclude: ['node_modules', 'src/mocks/**', 'src/__tests__/**', 'src/test/**', 'src/setupTests.js'],
        extension: ['.js', '.jsx'],
        requireEnv: false,
      }),
  ],
  // Rutas relativas: el build funciona en GitHub Pages sin importar el nombre del repositorio
  base: './',
  // Dirección y puerto fijos: Cypress espera la app en http://127.0.0.1:5173.
  // Se usa 127.0.0.1 y no "localhost" porque, según el sistema, "localhost" puede apuntar a IPv6 (::1)
  // mientras el servidor escucha en IPv4, y la espera del CI fallaría.
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  // El mock incluye la librería graphql (~400 kB); se sube el límite para que no avise en cada build
  build: { chunkSizeWarningLimit: 900 },
}))
