# Lecturas para Todos — Sistema de préstamos de biblioteca

Aplicación web para la biblioteca comunitaria **Lecturas para Todos**: permite consultar los libros por género literario, ver cuántas copias de cada libro están prestadas y disponibles, quién tiene cada copia y qué libros tiene prestados cada usuario, con sus fechas de préstamo y devolución.

El backend está simulado con **MSW (Mock Service Worker)**, que atiende dos APIs al mismo tiempo:

- **REST** → resumen de la biblioteca, géneros (con cantidad de libros y copias) y usuarios (con cantidad de préstamos)
- **GraphQL** → libros de un género (máximo 10) con copias y usuarios con préstamo, detalle de un libro y detalle de un usuario con sus préstamos; consumido con **Apollo Client**

![Libros por género](docs/capturas/02-libros-por-genero.png)

## Funcionalidades

**Usuarios y sus libros prestados**
- Lista de usuarios con la cantidad de libros prestados y vencidos; búsqueda por nombre o correo y filtro "solo con préstamos vencidos".
- Al elegir un usuario: sus libros prestados con **título, autor e ISBN**, **fecha de préstamo**, **fecha límite de devolución** y estado (al día, vencido, días de atraso), además del historial de devoluciones.

**Libros por género literario**
- Filtro por género con **máximo 10 libros por género** (si hay más, se indica "Mostrando 10 de 12").
- Cada libro muestra **título, autor, ISBN**, **copias prestadas y disponibles** y los **usuarios que tienen copias prestadas**.
- Búsqueda por título, autor o ISBN (sin importar tildes ni mayúsculas) y filtro "solo con copias disponibles".
- Detalle de cada libro con sus préstamos vigentes e historial.

**General**
- Diseño responsive con Tailwind CSS (celular, tablet y escritorio) y **modo oscuro** que se recuerda al volver.
- El género elegido y los filtros se conservan al ir a un detalle y volver (estado global con **Redux Toolkit**).
- Indicadores de carga, mensajes de error claros con **Reintentar** y la hora de los datos que se están viendo.
- Si una sección falla al mostrarse aparece un mensaje con opciones (no una página en blanco); si el servicio de datos no logra iniciar, se explica el problema.
- Sistema de **solo consulta** (no hay inicio de sesión ni se crean, editan o eliminan datos).

## Tecnologías

| Área | Herramientas |
|---|---|
| Aplicación | React 19 · Vite · React Router · Redux Toolkit + React Redux · Apollo Client · GraphQL |
| Estilos | Tailwind CSS 3 (configuración propia, modo oscuro, componentes con `@apply`) |
| Backend simulado | MSW 2 (REST + GraphQL) |
| Pruebas unitarias | Jest · React Testing Library · user-event · jest-dom |
| Pruebas E2E | Cypress · cobertura E2E con vite-plugin-istanbul + nyc |
| Calidad de código | ESLint con reglas propias · GitHub Actions |

## Instalación y ejecución

Requisitos: Node.js 20 o superior.

```bash
git clone https://github.com/EvatoRC/biblioteca-lecturas-para-todos.git
cd biblioteca-lecturas-para-todos
npm install
npm run dev
```

Abrir http://127.0.0.1:5173 (o http://localhost:5173). En la consola del navegador debe aparecer `[MSW] Mocking enabled.`

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (puerto 5173) |
| `npm run build` | Genera el sitio en `dist/` |
| `npm run lint` | Revisa el código con ESLint (`npm run lint:fix` corrige lo automático) |
| `npm test` | Pruebas unitarias |
| `npm test -- --coverage` | Pruebas unitarias + reporte de cobertura (falla bajo 90%) |
| `npm run test:e2e` | Levanta la app, ejecuta las pruebas E2E sin interfaz y muestra la cobertura E2E (falla bajo 50%) |
| `npm run cy:open` | Abre Cypress con interfaz (con `npm run dev` o `npm run dev:e2e` corriendo en otra consola) |
| `npm run deploy` | Publica el build en GitHub Pages |

## Estructura

```
.github/workflows/calidad.yml  # Integración continua: lint + Jest + Cypress en cada push
cypress/
├── e2e/                       # Pruebas E2E (un archivo por flujo)
├── fixtures/biblioteca.json   # Datos fijos de las pruebas E2E (independientes del mock de la app)
└── support/                   # cy.visitar(), cy.backendDePrueba(), errores simulados y recolección de cobertura
docs/capturas/                 # Capturas de la aplicación
src/
├── components/                # Layout, tarjetas, tablas, insignias, carga, errores y límites de errores
├── graphql/                   # Cliente Apollo, consultas y traducción de errores
├── hooks/                     # useApi (REST), useConsultaVigente (GraphQL), useTitulo
├── mocks/                     # Backend simulado: datos, reglas, esquema GraphQL y handlers REST
├── pages/                     # Una vista por ruta
├── services/api.js            # Cliente REST con caché, revalidación y clasificación de errores
├── store/                     # Redux: filtros (género, búsquedas) y preferencias (tema)
├── utils/                     # Funciones puras de formato y filtrado
├── __tests__/                 # Pruebas unitarias e integración (Jest + RTL + MSW)
├── App.jsx                    # Rutas
├── arranque.jsx               # Inicio del mock con reintentos y pantalla de error
└── main.jsx                   # Punto de entrada: Router + Apollo + Redux
tailwind.config.js             # Colores de la marca, tipografía y modo oscuro
```

## Rutas (React Router)

| Ruta | Vista | Datos |
|---|---|---|
| `/` | Inicio: cifras de la biblioteca y géneros | REST `/api/resumen`, `/api/generos` |
| `/libros` | Libros por género (máx. 10) con copias y usuarios | REST `/api/generos` + GraphQL `librosPorGenero` |
| `/libros/:isbn` | Detalle de un libro y sus préstamos | GraphQL `libro` |
| `/usuarios` | Lista de usuarios | REST `/api/usuarios` |
| `/usuarios/:idUsuario` | Libros prestados de un usuario (ruta anidada: se muestra junto a la lista) | GraphQL `usuario` |
| `*` | Página 404 | — |

Se usa `HashRouter` (las URL quedan como `/#/libros`) para que las rutas funcionen al recargar en GitHub Pages.

## Estado global (Redux Toolkit)

| Slice | Guarda | Para qué |
|---|---|---|
| `filtros` | Género elegido, búsqueda de libros, "solo disponibles", búsqueda de usuarios, "solo vencidos" | Que los filtros se conserven al ir a un detalle y volver |
| `preferencias` | Tema claro u oscuro | Se guarda en `localStorage` y se recupera al volver |

Los datos de las APIs **no** van en Redux: los REST se guardan en la caché de `services/api.js` y los GraphQL en la caché de Apollo. Redux guarda solo el estado de la interfaz.

## API simulada

### REST

| Método y ruta | Respuesta |
|---|---|
| `GET /api/resumen` | Totales: títulos, copias, prestadas, disponibles, usuarios, préstamos vigentes y vencidos |
| `GET /api/generos` | `[{ id, nombre, totalLibros, copiasPrestadas, copiasDisponibles }]` |
| `GET /api/usuarios` | `[{ id, nombre, email, tipo, prestamosActivos, prestamosVencidos }]` |

Para probar errores se puede agregar `?simular=404`, `?simular=500` o `?simular=json` (respuesta que no es JSON válido).

### GraphQL (`POST /graphql`)

```graphql
type Query {
  librosPorGenero(genero: ID!, limite: Int = 10): LibrosPorGenero!   # Máximo 10 libros
  libro(isbn: ID!): Libro                                            # null si no existe
  usuario(id: ID!): Usuario                                          # null si no existe
}
```

Los tipos se relacionan (`Libro → Prestamo → Usuario → Prestamo → Libro`), así una sola consulta trae un libro con sus copias y quiénes lo tienen, o un usuario con los datos de cada libro que tiene prestado. El esquema completo está en `src/mocks/schema.js`. El servidor calcula el **estado** de cada préstamo (`activo`, `vencido` o `devuelto`) y los **días restantes**; las fechas de los datos se ajustan al día de hoy para que siempre haya préstamos al día y vencidos.

## Pruebas

### Unitarias e integración (Jest + React Testing Library + MSW)

```bash
npm test -- --coverage
```

127 pruebas que cubren el cliente REST (caché, errores, timeout, respaldo), los hooks, los slices de Redux, las funciones de formato y filtrado, los componentes, las reglas del backend simulado (estados, copias, límite de 10, ISBN válidos) y cada vista renderizada con la aplicación completa. La cobertura mínima exigida es **90%** en sentencias, ramas, funciones y líneas.

### End-to-end (Cypress)

```bash
npm run test:e2e
```

18 pruebas en 4 archivos: inicio, libros por género, usuarios y préstamos, y navegación (menú, 404, modo oscuro, vista en celular). Las respuestas de las APIs las entrega Cypress con datos fijos (`cypress/fixtures/biblioteca.json`), así las pruebas no dependen de los datos del mock de la aplicación.

**Cobertura E2E:** `npm run test:e2e` levanta Vite en modo `e2e`, que instrumenta el código con `vite-plugin-istanbul`. Al terminar cada prueba se recogen los contadores (`window.__coverage__`) y `nyc` genera el reporte en `coverage-e2e/` (ver `coverage-e2e/index.html`). La ejecución falla si la cobertura E2E es menor al **50%**.

## Capturas

| Inicio | Detalle de un libro |
|---|---|
| ![Inicio](docs/capturas/01-inicio.png) | ![Detalle de un libro](docs/capturas/03-detalle-libro.png) |

| Usuario y sus préstamos | Modo oscuro | Celular |
|---|---|---|
| ![Usuario](docs/capturas/04-usuario-prestamos.png) | ![Modo oscuro](docs/capturas/05-modo-oscuro.png) | ![Celular](docs/capturas/06-movil.png) |
