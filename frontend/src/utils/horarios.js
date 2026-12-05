import { hojeISO } from './datas'

// Mesma regra do "check" de consultas.horario no banco:
// de 30 em 30 minutos, das 08:00 às 17:30.
export function gerarHorarios() {
  const horarios = []
  for (let hora = 8; hora <= 17; hora++) {
    const hh = String(hora).padStart(2, '0')
    horarios.push(`${hh}:00`, `${hh}:30`)
  }
  return horarios
}

// Horários que o tutor pode escolher:
//   - tira os ocupados (vindos de horarios_ocupados no banco);
//   - se a data for hoje, tira também os que já passaram.
// Comparar "HH:MM" como texto funciona porque o formato tem tamanho fixo.
export function horariosDisponiveis(data, ocupados) {
  const agora = new Date().toTimeString().slice(0, 5) // "HH:MM" no fuso do navegador
  const ehHoje = data === hojeISO()

  return gerarHorarios().filter((horario) => !ocupados.includes(horario) && (!ehHoje || horario > agora))
}

// "10:00:00" (banco) → "10:00"
export function formatarHorario(horario) {
  return horario?.slice(0, 5) ?? ''
}
