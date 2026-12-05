// Aviso curto dentro de formulários e páginas.
// tipo: 'erro' | 'sucesso' | 'info'. Erro usa role="alert" (anuncia na hora).
const estilos = {
  erro: 'border-red-200 bg-red-50 text-red-800',
  sucesso: 'border-musgo-100 bg-musgo-50 text-musgo-800',
  info: 'border-areia bg-white text-tinta-suave',
}

export default function Mensagem({ tipo = 'info', children }) {
  if (!children) return null
  return (
    <div role={tipo === 'erro' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${estilos[tipo]}`}>
      {children}
    </div>
  )
}
