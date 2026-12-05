import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Cadastrar from './pages/Cadastrar'
import Entrar from './pages/Entrar'
import Inicio from './pages/Inicio'
import MeusPets from './pages/MeusPets'
import MinhasConsultas from './pages/MinhasConsultas'
import NaoEncontrada from './pages/NaoEncontrada'
import ConsultasAdmin from './pages/admin/ConsultasAdmin'
import Veterinarios from './pages/admin/Veterinarios'
import RotaAdmin from './routes/RotaAdmin'
import RotaPrivada from './routes/RotaPrivada'

// Mapa de rotas (React Router). Rotas aninhadas:
//   Layout (menu + rodapé) envolve todas as páginas
//   └─ RotaPrivada exige login
//      └─ RotaAdmin exige perfil 'admin'
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Públicas */}
        <Route index element={<Inicio />} />
        <Route path="entrar" element={<Entrar />} />
        <Route path="cadastrar" element={<Cadastrar />} />

        {/* Exigem login */}
        <Route element={<RotaPrivada />}>
          <Route path="pets" element={<MeusPets />} />
          <Route path="consultas" element={<MinhasConsultas />} />

          {/* Só admin */}
          <Route path="admin" element={<RotaAdmin />}>
            <Route index element={<Navigate to="consultas" replace />} />
            <Route path="consultas" element={<ConsultasAdmin />} />
            <Route path="veterinarios" element={<Veterinarios />} />
          </Route>
        </Route>

        {/* 404: qualquer outro endereço */}
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}
