import { supabase } from './supabaseClient'

// CRUD de pets. O RLS garante que cada tutor só enxerga e altera os próprios pets;
// o filtro por user_id na listagem é só para o admin (que lê todos) ver apenas os dele aqui.
const colunas = 'id_pet, nome, especie, raca, data_nascimento'

export async function listarPets(userId) {
  const { data, error } = await supabase
    .from('pets')
    .select(colunas)
    .eq('user_id', userId)
    .order('nome')
  if (error) throw error
  return data
}

export async function buscarPet(idPet) {
  const { data, error } = await supabase.from('pets').select(colunas).eq('id_pet', idPet).single()
  if (error) throw error
  return data
}

// user_id não é enviado: o banco preenche com auth.uid() (default da coluna)
export async function criarPet(dados) {
  const { data, error } = await supabase.from('pets').insert(dados).select(colunas).single()
  if (error) throw error
  return data
}

export async function atualizarPet(idPet, dados) {
  const { data, error } = await supabase
    .from('pets')
    .update(dados)
    .eq('id_pet', idPet)
    .select(colunas)
    .single()
  if (error) throw error
  return data
}

// Se o pet tiver consultas, a FK "on delete restrict" faz o banco recusar (código 23503)
export async function excluirPet(idPet) {
  const { error } = await supabase.from('pets').delete().eq('id_pet', idPet)
  if (error) throw error
}
