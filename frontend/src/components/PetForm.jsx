import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ESPECIES } from '../utils/constantes'
import { hojeISO } from '../utils/datas'
import Botao from './Botao'
import { classesBotao } from './estilos'
import CampoFormulario from './CampoFormulario'
import CampoSelect from './CampoSelect'
import Mensagem from './Mensagem'

const petVazio = { nome: '', especie: '', raca: '', data_nascimento: '' }

function validar(dados) {
  const erros = {}
  if (!dados.nome.trim()) erros.nome = 'Informe o nome do pet.'
  else if (dados.nome.trim().length > 60) erros.nome = 'Use no máximo 60 caracteres.'
  if (!dados.especie) erros.especie = 'Escolha a espécie.'
  if (dados.raca.trim().length > 60) erros.raca = 'Use no máximo 60 caracteres.'
  if (dados.data_nascimento && dados.data_nascimento > hojeISO()) {
    erros.data_nascimento = 'A data de nascimento não pode estar no futuro.'
  }
  return erros
}

// UM formulário para CRIAR e EDITAR (muda só o que vem por props):
//   valoresIniciais → vazio ao criar, dados do pet ao editar
//   aoSalvar(dados) → a página decide se chama criarPet ou atualizarPet
//   salvando / erroServidor → vêm do useMutation da página
export default function PetForm({ valoresIniciais, aoSalvar, salvando, erroServidor, textoBotao }) {
  // State do formulário controlado. "?? ''" troca null do banco por texto vazio no input.
  const [dados, setDados] = useState({
    ...petVazio,
    ...valoresIniciais,
    raca: valoresIniciais?.raca ?? '',
    data_nascimento: valoresIniciais?.data_nascimento ?? '',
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

    // Campos opcionais vazios viram null no banco
    aoSalvar({
      nome: dados.nome.trim(),
      especie: dados.especie,
      raca: dados.raca.trim() || null,
      data_nascimento: dados.data_nascimento || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <CampoFormulario id="nome" rotulo="Nome" valor={dados.nome} aoMudar={atualizar('nome')} erro={erros.nome} maxLength={60} />
      <div className="grid gap-5 sm:grid-cols-2">
        <CampoSelect
          id="especie"
          rotulo="Espécie"
          valor={dados.especie}
          aoMudar={atualizar('especie')}
          opcoes={ESPECIES}
          erro={erros.especie}
        />
        <CampoFormulario
          id="raca"
          rotulo="Raça (opcional)"
          valor={dados.raca}
          aoMudar={atualizar('raca')}
          erro={erros.raca}
          maxLength={60}
          placeholder="Ex.: SRD, Siamês"
        />
      </div>
      <CampoFormulario
        id="data_nascimento"
        rotulo="Data de nascimento (opcional)"
        type="date"
        max={hojeISO()}
        valor={dados.data_nascimento}
        aoMudar={atualizar('data_nascimento')}
        erro={erros.data_nascimento}
      />

      <Mensagem tipo="erro">{erroServidor}</Mensagem>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link to="/pets" className={classesBotao('discreto')}>
          Cancelar
        </Link>
        <Botao type="submit" carregando={salvando} textoCarregando="Salvando…">
          {textoBotao}
        </Botao>
      </div>
    </form>
  )
}
