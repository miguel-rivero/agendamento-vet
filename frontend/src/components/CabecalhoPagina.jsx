// Título padrão das páginas internas. "children" recebe ações (ex.: botão "Novo pet").
export default function CabecalhoPagina({ titulo, descricao, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-musgo-800">{titulo}</h1>
        {descricao && <p className="mt-1 text-tinta-suave">{descricao}</p>}
      </div>
      {children && <div className="flex gap-2">{children}</div>}
    </div>
  )
}
