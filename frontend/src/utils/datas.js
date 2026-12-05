// Funções de data sem biblioteca. As datas do banco chegam como texto "AAAA-MM-DD".

// Hoje no fuso do navegador, no formato do <input type="date"> (AAAA-MM-DD)
export function hojeISO() {
  return new Date().toLocaleDateString('en-CA')
}

// "2021-03-09" → "09/03/2021" (sem new Date, para não errar por causa do fuso)
export function formatarData(iso) {
  if (!iso) return ''
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

// Idade aproximada: "3 anos", "1 ano", "8 meses", "Menos de 1 mês"
export function calcularIdade(iso) {
  if (!iso) return null
  const [ano, mes, dia] = iso.split('-').map(Number)
  const hoje = new Date()
  let meses = (hoje.getFullYear() - ano) * 12 + (hoje.getMonth() + 1 - mes)
  if (hoje.getDate() < dia) meses -= 1

  if (meses < 1) return 'Menos de 1 mês'
  if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`
  const anos = Math.floor(meses / 12)
  return `${anos} ${anos === 1 ? 'ano' : 'anos'}`
}
