// Traduz erros do Supabase/Postgres para mensagens que o usuário entende.
// Assim a tela nunca mostra "Invalid login credentials" ou "23505".
const mensagensPorCodigo = {
  // Supabase Auth
  invalid_credentials: 'E-mail ou senha incorretos.',
  user_already_exists: 'Este e-mail já está cadastrado. Tente entrar.',
  email_exists: 'Este e-mail já está cadastrado. Tente entrar.',
  weak_password: 'Senha fraca. Use pelo menos 6 caracteres.',
  email_address_invalid: 'Este e-mail não é válido.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  over_email_send_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  // PostgreSQL (vão aparecer nos CRUDs da Etapa 2)
  23505: 'Já existe um registro com esses dados.',
  23503: 'Não é possível concluir: existem registros ligados a este.',
  23514: 'Algum campo tem um valor que não é permitido.',
  42501: 'Você não tem permissão para fazer isso.',
  // PostgREST: .single() não achou a linha (não existe ou o RLS escondeu)
  PGRST116: 'Registro não encontrado ou você não tem acesso a ele.',
}

// "especificas" permite que cada tela troque a mensagem de um código.
// Ex.: traduzirErro(erro, { 23503: 'Este pet tem consultas...' })
export function traduzirErro(erro, especificas = {}) {
  if (!erro) return ''
  const mensagem = especificas[erro.code] ?? mensagensPorCodigo[erro.code]
  if (mensagem) return mensagem
  if (erro.message?.includes('Failed to fetch')) {
    return 'Sem conexão com o servidor. Verifique sua internet.'
  }
  console.error(erro) // ajuda a depurar no console do navegador
  return 'Algo deu errado. Tente novamente.'
}
