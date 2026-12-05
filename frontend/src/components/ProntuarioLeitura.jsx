// Prontuário só para leitura (visão do tutor)
export default function ProntuarioLeitura({ prontuario }) {
  const campos = [
    { rotulo: 'Diagnóstico', valor: prontuario.diagnostico },
    { rotulo: 'Tratamento', valor: prontuario.tratamento },
    { rotulo: 'Observações', valor: prontuario.observacao },
  ]

  return (
    <dl className="flex flex-col gap-4">
      {campos.map((campo) => (
        <div key={campo.rotulo}>
          <dt className="text-sm text-tinta-suave">{campo.rotulo}</dt>
          {/* Campos opcionais vazios mostram um traço */}
          <dd className="whitespace-pre-line text-tinta">{campo.valor || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
