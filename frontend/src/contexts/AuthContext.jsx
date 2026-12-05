import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import * as authService from '../services/authService'
import { AuthContext } from './useAuth'

// Provedor de autenticação: envolve o App (main.jsx) e oferece
// sessão, perfil, entrar, cadastrar e sair para toda a árvore de componentes.
export function AuthProvider({ children }) {
  // State: a sessão do Supabase (null = ninguém logado)
  const [sessao, setSessao] = useState(null)
  // Enquanto o Supabase não responde, não sabemos se há alguém logado
  const [carregandoSessao, setCarregandoSessao] = useState(true)
  const queryClient = useQueryClient()

  // useEffect com cleanup: começa a escutar o Auth quando o componente monta
  // e para de escutar quando desmonta (evita escutas duplicadas).
  // O onAuthStateChange já dispara logo de início com a sessão salva no navegador.
  useEffect(() => {
    const pararDeOuvir = authService.ouvirMudancasDeAuth((_evento, novaSessao) => {
      setSessao(novaSessao)
      setCarregandoSessao(false)
    })
    return pararDeOuvir
  }, [])

  const userId = sessao?.user?.id

  // useQuery: busca o perfil (nome + admin/usuario) sempre que muda o usuário.
  // enabled: só busca se houver alguém logado.
  const perfilQuery = useQuery({
    queryKey: ['perfil', userId],
    queryFn: () => authService.buscarPerfil(userId),
    enabled: Boolean(userId),
  })

  async function sair() {
    try {
      await authService.sair()
    } finally {
      // Limpa o cache para o próximo usuário não ver dados do anterior
      queryClient.clear()
    }
  }

  const valor = {
    sessao,
    nome: perfilQuery.data?.nome ?? '',
    perfil: perfilQuery.data?.perfil ?? null, // 'admin' | 'usuario' | null
    carregando: carregandoSessao || (Boolean(userId) && perfilQuery.isPending),
    erroPerfil: perfilQuery.error,
    recarregarPerfil: perfilQuery.refetch,
    entrar: authService.entrar,
    cadastrar: authService.cadastrar,
    sair,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
