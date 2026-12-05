import IconePata from './IconePata'

// Estado de LISTA VAZIA reutilizável. "children" recebe a ação principal
// (ex.: link "Cadastrar primeiro pet"), assim cada tela decide o botão.
export default function EstadoVazio({ titulo, texto, children }) {
  return (
    <div className="rounded-xl border border-dashed border-areia bg-white px-6 py-12 text-center">
      <IconePata className="mx-auto h-10 w-10 text-musgo-100" />
      <h2 className="mt-4 font-serif text-xl font-semibold text-musgo-800">{titulo}</h2>
      {texto && <p className="mx-auto mt-2 max-w-sm text-tinta-suave">{texto}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
