import { Navigate, Outlet } from 'react-router-dom'
import Carregando from '../components/Carregando'
import EstadoErro from '../components/EstadoErro'
import { useAuth } from '../contexts/useAuth'
import { traduzirErro } from '../services/erros'

// Rota protegida (React Router): só deixa passar quem está logado.
// <Outlet /> mostra a rota "filha" que foi acessada.
// Lembrete: isto só melhora a navegação. Quem protege o DADO é o RLS no banco.
export default function RotaPrivada() {
  const { sessao, carregando, erroPerfil, recarregarPerfil } = useAuth()

  // Renderização condicional: cada situação mostra uma coisa diferente
  if (carregando) return <Carregando texto="Verificando sua sessão…" />

  // replace: substitui a página no histórico, então o "voltar" não cai em loop
  if (!sessao) return <Navigate to="/entrar" replace />

  if (erroPerfil) {
    return (
      <EstadoErro
        mensagem={`Não foi possível carregar seu perfil. ${traduzirErro(erroPerfil)}`}
        aoTentarNovamente={recarregarPerfil}
      />
    )
  }

  return <Outlet />
}
