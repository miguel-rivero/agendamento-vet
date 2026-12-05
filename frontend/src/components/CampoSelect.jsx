// Select controlado, no mesmo padrão do CampoFormulario.
// opcoes: lista de { valor, rotulo }, renderizada com .map
export default function CampoSelect({ id, rotulo, valor, aoMudar, opcoes, erro, textoVazio = 'Selecione…', ...resto }) {
  const idAjuda = erro ? `${id}-ajuda` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-tinta">
        {rotulo}
      </label>
      <select
        id={id}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={idAjuda}
        className={`rounded-lg border bg-white px-3 py-2.5 text-base text-tinta ${
          erro ? 'border-red-600' : 'border-borda-campo hover:border-musgo-700'
        }`}
        {...resto}
      >
        <option value="">{textoVazio}</option>
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      {erro && (
        <p id={idAjuda} className="text-sm text-red-700">
          {erro}
        </p>
      )}
    </div>
  )
}
