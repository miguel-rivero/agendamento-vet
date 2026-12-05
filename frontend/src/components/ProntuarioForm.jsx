import { useState } from 'react'
import Botao from './Botao'
import CampoAreaTexto from './CampoAreaTexto'
import Mensagem from './Mensagem'

function validar(dados) {
  const erros = {}
  if (!dados.diagnostico.trim()) erros.diagnostico = 'Informe o diagnóstico.'
  return erros
}

// Mesmo padrão dos outros formulários: um componente para criar e editar.
// valoresIniciais vem vazio (novo prontuário) ou com o prontuário salvo (edição).
export default function ProntuarioForm({ valoresIniciais, aoSalvar, salvando, erroServidor, textoBotao }) {
  const [dados, setDados] = useState({
    diagnostico: valoresIniciais?.diagnostico ?? '',
    tratamento: valoresIniciais?.tratamento ?? '',
    observacao: valoresIniciais?.observacao ?? '',
  })
  const [erros, setErros] = useState({})

  function atualizar(campo) {
    return (valor) => setDados({ ...dados, [campo]: valor })
  }

  function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = validar(dados)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    aoSalvar({
      diagnostico: dados.diagnostico.trim(),
      tratamento: dados.tratamento.trim() || null,
      observacao: dados.observacao.trim() || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <CampoAreaTexto id="diagnostico" rotulo="Diagnóstico" valor={dados.diagnostico} aoMudar={atualizar('diagnostico')} erro={erros.diagnostico} maxLength={2000} />
      <CampoAreaTexto id="tratamento" rotulo="Tratamento (opcional)" valor={dados.tratamento} aoMudar={atualizar('tratamento')} maxLength={2000} />
      <CampoAreaTexto id="observacao" rotulo="Observações (opcional)" valor={dados.observacao} aoMudar={atualizar('observacao')} maxLength={2000} />

      <Mensagem tipo="erro">{erroServidor}</Mensagem>

      <div className="flex justify-end">
        <Botao type="submit" carregando={salvando} textoCarregando="Salvando…">
          {textoBotao}
        </Botao>
      </div>
    </form>
  )
}
