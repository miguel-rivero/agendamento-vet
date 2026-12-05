import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

// Fica DENTRO da RotaPrivada (App.jsx). Quando chega aqui, o login e o perfil
// já foram verificados, então só falta conferir se o perfil é 'admin'.
export default function RotaAdmin() {
  const { perfil } = useAuth()

  if (perfil !== 'admin') return <Navigate to="/consultas" replace />

  return <Outlet />
}
