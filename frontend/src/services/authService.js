import { supabase } from './supabaseClient'

// Regra do projeto: componentes não chamam o Supabase direto.
// Cada função aqui devolve o dado ou LANÇA o erro (if (error) throw error),
// para o TanStack Query / try-catch tratarem na tela.

export async function entrar(email, senha) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw error
  return data
}

// O "nome" vai em options.data e o trigger handle_new_user (schema.sql)
// usa esse valor para criar a linha em perfis, sempre como 'usuario'.
export async function cadastrar(nome, email, senha) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { nome } },
  })
  if (error) throw error
  return data
}

export async function sair() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Escuta login, logout e renovação de token.
// Devolve a função que cancela a escuta (usada no cleanup do useEffect).
export function ouvirMudancasDeAuth(callback) {
  const { data } = supabase.auth.onAuthStateChange(callback)
  return () => data.subscription.unsubscribe()
}

// Busca nome e perfil (admin/usuario) de quem está logado.
// O RLS de perfis só deixa cada um ler a própria linha (ou admin ler todas).
export async function buscarPerfil(userId) {
  const { data, error } = await supabase
    .from('perfis')
    .select('nome, perfil')
    .eq('user_id', userId)
    .single()
  if (error) throw error
  return data
}
