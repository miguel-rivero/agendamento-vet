import { classesBotao } from './estilos'

// Componente reutilizável com Props:
//   variante  → aparência ('primario' | 'secundario' | 'discreto' | 'perigo')
//   carregando → desabilita e troca o texto (evita clique duplo ao salvar)
//   ...resto  → repassa qualquer outra prop (onClick, type, aria-*) ao <button>
export default function Botao({
  children,
  variante = 'primario',
  type = 'button',
  carregando = false,
  textoCarregando = 'Aguarde…',
  className = '',
  disabled = false,
  ...resto
}) {
  return (
    <button
      type={type}
      disabled={carregando || disabled}
      className={`${classesBotao(variante)} ${className}`}
      {...resto}
    >
      {carregando ? textoCarregando : children}
    </button>
  )
}
