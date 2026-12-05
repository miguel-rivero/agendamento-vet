import { useState } from 'react'
import { Link } from 'react-router-dom'
import Botao from './Botao'
import { classesBotao } from './estilos'
import CampoFormulario from './CampoFormulario'
import Mensagem from './Mensagem'

const veterinarioVazio = { nome: '', crmv: '', especialidade: '' }

// CRMV no formato UF-número, ex.: SP-12345
const formatoCrmv = /^[A-Z]{2}-\d{1,6}$/

function validar(dados) {
  const erros = {}
  if (!dados.nome.trim()) erros.nome = 'Informe o nome.'
  if (!formatoCrmv.test(dados.crmv.trim().toUpperCase())) {
    erros.crmv = 'Use o formato UF-número, ex.: SP-12345.'
  }
  if (!dados.especialidade.trim()) erros.especialidade = 'Informe a especialidade.'
  return erros
}

// Mesmo padrão do PetForm: um componente para criar e editar, controlado por props.
export default function VeterinarioForm({ valoresIniciais, aoSalvar, salvando, erroServidor, textoBotao }) {
  const [dados, setDados] = useState({ ...veterinarioVazio, ...valoresIniciais })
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
      nome: dados.nome.trim(),
      crmv: dados.crmv.trim().toUpperCase(),
      especialidade: dados.especialidade.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <CampoFormulario id="nome" rotulo="Nome completo" valor={dados.nome} aoMudar={atualizar('nome')} erro={erros.nome} maxLength={100} />
      <div className="grid gap-5 sm:grid-cols-2">
        <CampoFormulario
          id="crmv"
          rotulo="CRMV"
          valor={dados.crmv}
          aoMudar={atualizar('crmv')}
          erro={erros.crmv}
          dica={!erros.crmv ? 'Formato UF-número, ex.: SP-12345.' : undefined}
          autoCapitalize="characters"
          maxLength={9}
        />
        <CampoFormulario
          id="especialidade"
          rotulo="Especialidade"
          valor={dados.especialidade}
          aoMudar={atualizar('especialidade')}
          erro={erros.especialidade}
          placeholder="Ex.: Clínica geral"
          maxLength={60}
        />
      </div>

      <Mensagem tipo="erro">{erroServidor}</Mensagem>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          to="/admin/veterinarios"
          className={classesBotao('discreto')}
        >
          Cancelar
        </Link>
        <Botao type="submit" carregando={salvando} textoCarregando="Salvando…">
          {textoBotao}
        </Botao>
      </div>
    </form>
  )
}
