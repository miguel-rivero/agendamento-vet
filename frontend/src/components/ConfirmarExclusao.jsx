import { useEffect, useRef } from 'react'
import Botao from './Botao'

// Janela de confirmação usando o <dialog> nativo do HTML:
// ele já prende o foco dentro da janela e fecha com Esc (acessível sem biblioteca).
// Props: aberto (boolean), titulo, children (texto), carregando, aoConfirmar, aoCancelar.
export default function ConfirmarExclusao({
  aberto,
  titulo,
  children,
  textoConfirmar = 'Excluir',
  carregando = false,
  aoConfirmar,
  aoCancelar,
}) {
  // useRef: acesso direto ao elemento <dialog> para chamar showModal()/close()
  const dialogRef = useRef(null)

  // Sincroniza a prop "aberto" com o dialog de verdade
  useEffect(() => {
    const dialog = dialogRef.current
    if (aberto && !dialog.open) dialog.showModal()
    if (!aberto && dialog.open) dialog.close()
  }, [aberto])

  function handleCancelarComEsc(evento) {
    evento.preventDefault() // quem fecha é o state do pai, não o navegador
    if (!carregando) aoCancelar()
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancelarComEsc}
      aria-labelledby="confirmar-titulo"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-tinta shadow-xl backdrop:bg-tinta/50"
    >
      <h2 id="confirmar-titulo" className="font-serif text-xl font-semibold text-musgo-800">
        {titulo}
      </h2>
      <div className="mt-2 text-tinta-suave">{children}</div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {/* "Cancelar" vem primeiro no foco: a opção segura é a padrão */}
        <Botao variante="secundario" onClick={aoCancelar} disabled={carregando}>
          Cancelar
        </Botao>
        <Botao variante="perigo" onClick={aoConfirmar} carregando={carregando} textoCarregando="Excluindo…">
          {textoConfirmar}
        </Botao>
      </div>
    </dialog>
  )
}
