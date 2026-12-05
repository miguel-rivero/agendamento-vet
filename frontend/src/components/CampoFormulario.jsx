// Campo controlado: o valor vem do state do componente pai (prop "valor")
// e cada tecla avisa o pai pela prop "aoMudar" (evento onChange).
// O <label htmlFor> ligado ao id deixa o campo acessível a leitores de tela.
export default function CampoFormulario({ id, rotulo, valor, aoMudar, erro, dica, type = 'text', ...resto }) {
  const idAjuda = erro || dica ? `${id}-ajuda` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-tinta">
        {rotulo}
      </label>
      <input
        id={id}
        type={type}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={idAjuda}
        className={`rounded-lg border bg-white px-3 py-2.5 text-base text-tinta placeholder:text-tinta-suave ${
          erro ? 'border-red-600' : 'border-borda-campo hover:border-musgo-700'
        }`}
        {...resto}
      />
      {(erro || dica) && (
        <p id={idAjuda} className={`text-sm ${erro ? 'text-red-700' : 'text-tinta-suave'}`}>
          {erro || dica}
        </p>
      )}
    </div>
  )
}
