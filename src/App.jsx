import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Inicio from './pages/Inicio'
import Libros from './pages/Libros'
import DetalleLibro from './pages/DetalleLibro'
import Usuarios from './pages/Usuarios'
import SinUsuarioSeleccionado from './pages/SinUsuarioSeleccionado'
import DetalleUsuario from './pages/DetalleUsuario'
import NoEncontrada from './pages/NoEncontrada'
import { LimiteGeneral } from './components/LimiteErrores'

export default function App() {
  return (
    // Límite general, por si falla algo fuera de las vistas (por ejemplo, el propio Layout)
    <LimiteGeneral general>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/libros" element={<Libros />} />
          <Route path="/libros/:isbn" element={<DetalleLibro />} />
          {/* Ruta anidada: la lista de usuarios se mantiene y el detalle se muestra a su lado */}
          <Route path="/usuarios" element={<Usuarios />}>
            <Route index element={<SinUsuarioSeleccionado />} />
            <Route path=":idUsuario" element={<DetalleUsuario />} />
          </Route>
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </LimiteGeneral>
  )
}
