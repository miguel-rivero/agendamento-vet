// Classes do Tailwind compartilhadas entre <Botao> e <Link> com cara de botão.
const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60'

const variantes = {
  primario: 'bg-musgo-700 text-white hover:bg-musgo-800',
  secundario: 'border border-musgo-700 text-musgo-800 hover:bg-musgo-50',
  discreto: 'text-tinta-suave hover:bg-musgo-50 hover:text-musgo-800',
  perigo: 'bg-red-700 text-white hover:bg-red-800',
}

export function classesBotao(variante = 'primario') {
  return `${base} ${variantes[variante]}`
}
