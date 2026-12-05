import { supabase } from './supabaseClient'

// CRUD de veterinários. Só o admin consegue gravar: o RLS usa is_admin().
const colunas = 'id_veterinario, nome, crmv, especialidade, ativo'

// Ativos primeiro, depois por nome
export async function listarVeterinarios() {
  const { data, error } = await supabase
    .from('veterinarios')
    .select(colunas)
    .order('ativo', { ascending: false })
    .order('nome')
  if (error) throw error
  return data
}

// Para o agendamento: só quem está ativo
export async function listarVeterinariosAtivos() {
  const { data, error } = await supabase
    .from('veterinarios')
    .select(colunas)
    .eq('ativo', true)
    .order('nome')
  if (error) throw error
  return data
}

export async function buscarVeterinario(idVeterinario) {
  const { data, error } = await supabase
    .from('veterinarios')
    .select(colunas)
    .eq('id_veterinario', idVeterinario)
    .single()
  if (error) throw error
  return data
}

export async function criarVeterinario(dados) {
  const { data, error } = await supabase.from('veterinarios').insert(dados).select(colunas).single()
  if (error) throw error
  return data
}

export async function atualizarVeterinario(idVeterinario, dados) {
  const { data, error } = await supabase
    .from('veterinarios')
    .update(dados)
    .eq('id_veterinario', idVeterinario)
    .select(colunas)
    .single()
  if (error) throw error
  return data
}

// Ativar/desativar é só um update do campo "ativo"
export function alterarAtivo(idVeterinario, ativo) {
  return atualizarVeterinario(idVeterinario, { ativo })
}

// Com consultas ligadas, a FK "on delete restrict" recusa (código 23503)
export async function excluirVeterinario(idVeterinario) {
  const { error } = await supabase.from('veterinarios').delete().eq('id_veterinario', idVeterinario)
  if (error) throw error
}
