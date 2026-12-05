import { supabase } from './supabaseClient'

// Só o admin grava prontuários (RLS com is_admin()), e só em consulta 'realizada'.
// O tutor lê o prontuário junto com a consulta (embed em consultasService).
const colunas = 'id_prontuario, id_consulta, diagnostico, observacao, tratamento'

export async function criarProntuario(idConsulta, dados) {
  const { data, error } = await supabase
    .from('prontuarios')
    .insert({ ...dados, id_consulta: Number(idConsulta) })
    .select(colunas)
    .single()
  if (error) throw error
  return data
}

export async function atualizarProntuario(idProntuario, dados) {
  const { data, error } = await supabase
    .from('prontuarios')
    .update(dados)
    .eq('id_prontuario', idProntuario)
    .select(colunas)
    .single()
  if (error) throw error
  return data
}
