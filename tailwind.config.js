// Configuración de Tailwind CSS
/** @type {import('tailwindcss').Config} */
export default {
  // Archivos donde Tailwind busca clases: solo se generan las que realmente se usan
  content: ['./index.html', './src/**/*.{js,jsx}'],

  // Modo oscuro por clase: se activa poniendo class="dark" en <html> (lo hace el Layout según Redux)
  darkMode: 'class',

  theme: {
    extend: {
      // Colores propios de la biblioteca: "marca" (verde azulado, como el lomo de un libro)
      // y "papel" (tono cálido de fondo). Se usan como bg-marca-600, text-papel-50, etc.
      colors: {
        marca: {
          50: '#effaf8',
          100: '#d7f2ed',
          200: '#b0e4db',
          300: '#7dcfc3',
          400: '#4bb3a7',
          500: '#2f978c',
          600: '#237a72',
          700: '#20625d',
          800: '#1e4f4b',
          900: '#1c423f',
          950: '#0b2725',
        },
        papel: {
          50: '#fbf8f1',
          100: '#f5eedd',
          200: '#ebdcb9',
        },
      },
      fontFamily: {
        titulo: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
}
