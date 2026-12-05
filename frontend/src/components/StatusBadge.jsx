// Selo colorido de status. Já preparado para as consultas (Parte 2).
// Cor nunca é a única pista: o texto do status sempre aparece.
const estilos = {
  ativo: { rotulo: 'Ativo', classe: 'bg-musgo-100 text-musgo-800' },
  inativo: { rotulo: 'Inativo', classe: 'bg-stone-200 text-stone-700' },
  agendada: { rotulo: 'Agendada', classe: 'bg-sky-100 text-sky-800' },
  realizada: { rotulo: 'Realizada', classe: 'bg-musgo-100 text-musgo-800' },
  cancelada: { rotulo: 'Cancelada', classe: 'bg-stone-200 text-stone-700' },
}

export default function StatusBadge({ status }) {
  const estilo = estilos[status] ?? { rotulo: status, classe: 'bg-stone-200 text-stone-700' }
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${estilo.classe}`}>
      {estilo.rotulo}
    </span>
  )
}
