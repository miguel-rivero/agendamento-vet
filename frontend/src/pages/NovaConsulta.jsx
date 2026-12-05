import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Botao from '../components/Botao'
import CabecalhoPagina from '../components/CabecalhoPagina'
import CampoAreaTexto from '../components/CampoAreaTexto'
import CampoFormulario from '../components/CampoFormulario'
import CampoSelect from '../components/CampoSelect'
import Carregando from '../components/Carregando'
import EstadoErro from '../components/EstadoErro'
import EstadoVazio from '../components/EstadoVazio'
import Mensagem from '../components/Mensagem'
import SeletorHorario from '../components/SeletorHorario'
import { classesBotao } from '../components/estilos'
import { useAuth } from '../contexts/useAuth'
import { agendarConsulta, buscarHorariosOcupados } from '../services/consultasService'
import { traduzirErro } from '../services/erros'
import { listarPets } from '../services/petsService'
import { listarVeterinariosAtivos } from '../services/veterinariosService'
import { formatarData, hojeISO } from '../utils/datas'
import { horariosDisponiveis } from '../utils/horarios'

const consultaVazia = { id_pet: '', id_veterinario: '', data_consulta: '', horario: '', motivo: '' }

const mensagensAgendamento = {
  23505: 'Esse horário acabou de ser ocupado. Escolha outro.',
  42501: 'Não foi possível agendar: confira se o veterinário continua ativo e se a data não passou.',
}

export default function NovaConsulta() {
  const { sessao } = useAuth()
  const userId = sessao.user.id
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [dados, setDados] = useState(consultaVazia)
  const [erros, setErros] = useState({})

  // Três leituras com useQuery: pets do tutor, veterinários ativos e horários ocupados
  const petsQuery = useQuery({ queryKey: ['pets', userId], queryFn: () => listarPets(userId) })
  const veterinariosQuery = useQuery({ queryKey: ['veterinarios', 'ativos'], queryFn: listarVeterinariosAtivos })

  // Os horários dependem do veterinário e da data: só busca quando os dois estão escolhidos.
  // Como eles fazem parte da queryKey, trocar um deles dispara uma nova busca.
  const podeBuscarHorarios = Boolean(dados.id_veterinario && dados.data_consulta >= hojeISO())
  const horariosQuery = useQuery({
    queryKey: ['horarios-ocupados', dados.id_veterinario, dados.data_consulta],
    queryFn: () => buscarHorariosOcupados(dados.id_veterinario, dados.data_consulta),
    enabled: podeBuscarHorarios,
  })

  const livres = horariosQuery.data ? horariosDisponiveis(dados.data_consulta, horariosQuery.data) : []

  const agendar = useMutation({
    mutationFn: () =>
      agendarConsulta({
        id_pet: Number(dados.id_pet),
        id_veterinario: Number(dados.id_veterinario),
        data_consulta: dados.data_consulta,
        horario: dados.horario,
        motivo: dados.motivo.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultas'] })
      queryClient.invalidateQueries({ queryKey: ['horarios-ocupados'] })
      navigate('/consultas', {
        state: { mensagem: `Consulta agendada para ${formatarData(dados.data_consulta)} às ${dados.horario}.` },
      })
    },
    onError: (erro) => {
      // Alguém pegou o horário antes: limpa a escolha e recarrega a grade
      if (erro.code === '23505') {
        setDados((atual) => ({ ...atual, horario: '' }))
        horariosQuery.refetch()
      }
    },
  })

  function atualizar(campo) {
    return (valor) => {
      const novo = { ...dados, [campo]: valor }
      // Trocar veterinário ou data invalida o horário escolhido
      if (campo === 'id_veterinario' || campo === 'data_consulta') novo.horario = ''
      setDados(novo)
    }
  }

  function validar() {
    const novosErros = {}
    if (!dados.id_pet) novosErros.id_pet = 'Escolha o pet.'
    if (!dados.id_veterinario) novosErros.id_veterinario = 'Escolha o veterinário.'
    if (!dados.data_consulta) novosErros.data_consulta = 'Escolha a data.'
    else if (dados.data_consulta < hojeISO()) novosErros.data_consulta = 'A data não pode estar no passado.'
    if (!dados.horario || !livres.includes(dados.horario)) novosErros.horario = 'Escolha um horário livre.'
    if (!dados.motivo.trim()) novosErros.motivo = 'Conte brevemente o motivo da consulta.'
    return novosErros
  }

  function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = validar()
    setErros(novosErros)
    if (Object.keys(novosErros).length === 0) agendar.mutate()
  }

  // Área de horários com os próprios estados: aguardando escolha, Loading, Erro, Vazio e lista
  function renderizarHorarios() {
    const erroHorario = erros.horario && <p className="mt-1.5 text-sm text-red-700">{erros.horario}</p>

    if (!podeBuscarHorarios) {
      return (
        <div>
          <p className="text-sm font-medium text-tinta">Horário</p>
          <p className="mt-2 text-sm text-tinta-suave">Escolha o veterinário e a data para ver os horários livres.</p>
          {erroHorario}
        </div>
      )
    }
    if (horariosQuery.isPending) return <p role="status" className="text-sm text-tinta-suave">Buscando horários livres…</p>
    if (horariosQuery.isError) {
      return <EstadoErro mensagem="Não foi possível carregar os horários." aoTentarNovamente={horariosQuery.refetch} />
    }
    if (livres.length === 0) {
      return (
        <div>
          <Mensagem tipo="info">Nenhum horário livre nesta data. Tente outro dia ou outro veterinário.</Mensagem>
          {erroHorario}
        </div>
      )
    }
    return <SeletorHorario horarios={livres} valor={dados.horario} aoMudar={atualizar('horario')} erro={erros.horario} />
  }

  // Estados da página inteira
  if (petsQuery.isPending || veterinariosQuery.isPending) return <Carregando texto="Preparando o agendamento…" />

  if (petsQuery.isError || veterinariosQuery.isError) {
    return (
      <EstadoErro
        mensagem={traduzirErro(petsQuery.error || veterinariosQuery.error)}
        aoTentarNovamente={() => {
          petsQuery.refetch()
          veterinariosQuery.refetch()
        }}
      />
    )
  }

  if (petsQuery.data.length === 0) {
    return (
      <EstadoVazio titulo="Cadastre um pet primeiro" texto="Para agendar, você precisa ter pelo menos um pet cadastrado.">
        <Link to="/pets/novo" className={classesBotao('primario')}>
          Cadastrar pet
        </Link>
      </EstadoVazio>
    )
  }

  if (veterinariosQuery.data.length === 0) {
    return <EstadoVazio titulo="Nenhum veterinário disponível" texto="No momento não há veterinários ativos. Tente mais tarde." />
  }

  return (
    <section className="mx-auto max-w-2xl">
      <CabecalhoPagina titulo="Agendar consulta" descricao="Só aparecem horários livres. Consultas duram 30 minutos." />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 rounded-xl border border-areia bg-white p-5 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <CampoSelect
            id="id_pet"
            rotulo="Pet"
            valor={dados.id_pet}
            aoMudar={atualizar('id_pet')}
            opcoes={petsQuery.data.map((pet) => ({ valor: String(pet.id_pet), rotulo: pet.nome }))}
            erro={erros.id_pet}
          />
          <CampoSelect
            id="id_veterinario"
            rotulo="Veterinário"
            valor={dados.id_veterinario}
            aoMudar={atualizar('id_veterinario')}
            opcoes={veterinariosQuery.data.map((vet) => ({
              valor: String(vet.id_veterinario),
              rotulo: `${vet.nome} · ${vet.especialidade}`,
            }))}
            erro={erros.id_veterinario}
          />
        </div>

        <div className="sm:max-w-xs">
          <CampoFormulario
            id="data_consulta"
            rotulo="Data"
            type="date"
            min={hojeISO()}
            valor={dados.data_consulta}
            aoMudar={atualizar('data_consulta')}
            erro={erros.data_consulta}
          />
        </div>

        {renderizarHorarios()}

        <CampoAreaTexto
          id="motivo"
          rotulo="Motivo da consulta"
          valor={dados.motivo}
          aoMudar={atualizar('motivo')}
          erro={erros.motivo}
          placeholder="Ex.: vacina anual, coceira nas orelhas há uma semana"
          maxLength={500}
        />

        <Mensagem tipo="erro">{agendar.error && traduzirErro(agendar.error, mensagensAgendamento)}</Mensagem>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link to="/consultas" className={classesBotao('discreto')}>
            Voltar
          </Link>
          <Botao type="submit" carregando={agendar.isPending} textoCarregando="Agendando…">
            Agendar consulta
          </Botao>
        </div>
      </form>
    </section>
  )
}
