import { supabase } from './supabaseClient'

// Colunas com "embed" do PostgREST: traz junto o pet, o veterinário e o prontuário
// (pelas chaves estrangeiras), sem precisar de várias requisições.
const colunasBase = `
  id_consulta, data_consulta, horario, motivo, status,
  veterinarios ( id_veterinario, nome, especialidade ),
  prontuarios ( id_prontuario, diagnostico, observacao, tratamento )
`

// O prontuário é 1:0..1. Dependendo da versão, o PostgREST devolve objeto ou lista;
// aqui padronizamos para "prontuario: objeto ou null".
function normalizar(consulta) {
  const { prontuarios, ...resto } = consulta
  const prontuario = Array.isArray(prontuarios) ? (prontuarios[0] ?? null) : (prontuarios ?? null)
  return { ...resto, prontuario }
}

// Tutor: só as consultas dos próprios pets.
// O RLS já filtra; "pets!inner" + eq garante que o admin também veja só as dele aqui.
export async function listarMinhasConsultas(userId) {
  const { data, error } = await supabase
    .from('consultas')
    .select(`${colunasBase}, pets!inner ( id_pet, nome, user_id )`)
    .eq('pets.user_id', userId)
    .order('data_consulta', { ascending: false })
    .order('horario', { ascending: false })
  if (error) throw error
  return data.map(normalizar)
}

// Admin: todas, com filtros opcionais. Traz também o nome do tutor (pets → perfis).
export async function listarConsultasAdmin({ data, status }) {
  let consulta = supabase
    .from('consultas')
    .select(`${colunasBase}, pets ( id_pet, nome, perfis ( nome ) )`)
    .order('data_consulta', { ascending: false })
    .order('horario', { ascending: true })

  if (data) consulta = consulta.eq('data_consulta', data)
  if (status) consulta = consulta.eq('status', status)

  const { data: linhas, error } = await consulta
  if (error) throw error
  return linhas.map(normalizar)
}

export async function buscarConsulta(idConsulta) {
  const { data, error } = await supabase
    .from('consultas')
    .select(`${colunasBase}, pets ( id_pet, nome, especie, perfis ( nome ) )`)
    .eq('id_consulta', idConsulta)
    .single()
  if (error) throw error
  return normalizar(data)
}

// O RLS confere: pet do usuário, veterinário ativo, data >= hoje e status 'agendada'.
// O índice único barra horário já ocupado (código 23505).
export async function agendarConsulta(dados) {
  const { data, error } = await supabase.from('consultas').insert(dados).select('id_consulta').single()
  if (error) throw error
  return data
}

// Tutor: o trigger proteger_consulta só permite mudar de 'agendada' para 'cancelada'
export function cancelarConsulta(idConsulta) {
  return alterarStatusConsulta(idConsulta, 'cancelada')
}

// Admin: 'realizada' ou 'cancelada'
export async function alterarStatusConsulta(idConsulta, status) {
  const { data, error } = await supabase
    .from('consultas')
    .update({ status })
    .eq('id_consulta', idConsulta)
    .select('id_consulta, status')
    .single()
  if (error) throw error
  return data
}

// Chama a função do banco horarios_ocupados (RPC). Ela devolve só os horários,
// sem dados de outros tutores. Padronizamos para "HH:MM".
export async function buscarHorariosOcupados(idVeterinario, data) {
  const { data: linhas, error } = await supabase.rpc('horarios_ocupados', {
    p_id_veterinario: Number(idVeterinario),
    p_data: data,
  })
  if (error) throw error
  return linhas.map((linha) => {
    const valor = typeof linha === 'object' ? Object.values(linha)[0] : linha
    return String(valor).slice(0, 5)
  })
}
