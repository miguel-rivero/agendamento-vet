import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Cadastrar from './pages/Cadastrar'
import ConsultaDetalhe from './pages/ConsultaDetalhe'
import Entrar from './pages/Entrar'
import Inicio from './pages/Inicio'
import MeusPets from './pages/MeusPets'
import MinhasConsultas from './pages/MinhasConsultas'
import NaoEncontrada from './pages/NaoEncontrada'
import NovaConsulta from './pages/NovaConsulta'
import PetEditar from './pages/PetEditar'
import ConsultaAdmin from './pages/admin/ConsultaAdmin'
import ConsultasAdmin from './pages/admin/ConsultasAdmin'
import VeterinarioEditar from './pages/admin/VeterinarioEditar'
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
          {/* O mesmo componente atende criar e editar */}
          <Route path="pets/novo" element={<PetEditar />} />
          <Route path="pets/:id/editar" element={<PetEditar />} />
          <Route path="consultas" element={<MinhasConsultas />} />
          {/* "nova" é um caminho fixo: o Router o prefere em vez de ":id" */}
          <Route path="consultas/nova" element={<NovaConsulta />} />
          <Route path="consultas/:id" element={<ConsultaDetalhe />} />

          {/* Só admin */}
          <Route path="admin" element={<RotaAdmin />}>
            <Route index element={<Navigate to="consultas" replace />} />
            <Route path="consultas" element={<ConsultasAdmin />} />
            <Route path="consultas/:id" element={<ConsultaAdmin />} />
            <Route path="veterinarios" element={<Veterinarios />} />
            <Route path="veterinarios/novo" element={<VeterinarioEditar />} />
            <Route path="veterinarios/:id/editar" element={<VeterinarioEditar />} />
          </Route>
        </Route>

        {/* 404: qualquer outro endereço */}
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}
