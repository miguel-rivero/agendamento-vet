import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Botao from '../../components/Botao'
import Carregando from '../../components/Carregando'
import DialogoConfirmacao from '../../components/DialogoConfirmacao'
import EstadoErro from '../../components/EstadoErro'
import Mensagem from '../../components/Mensagem'
import ProntuarioForm from '../../components/ProntuarioForm'
import ResumoConsulta from '../../components/ResumoConsulta'
import { alterarStatusConsulta, buscarConsulta } from '../../services/consultasService'
import { traduzirErro } from '../../services/erros'
import { atualizarProntuario, criarProntuario } from '../../services/prontuariosService'

// Detalhe da consulta para o admin: mudar status e criar/editar o prontuário
export default function ConsultaAdmin() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [aviso, setAviso] = useState(null)
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)

  const consultaQuery = useQuery({
    queryKey: ['consulta', id],
    queryFn: () => buscarConsulta(id),
  })

  // Depois de qualquer gravação, marca como desatualizados o detalhe e as listas
  function recarregarDados() {
    queryClient.invalidateQueries({ queryKey: ['consulta', id] })
    queryClient.invalidateQueries({ queryKey: ['consultas'] })
    queryClient.invalidateQueries({ queryKey: ['horarios-ocupados'] })
  }

  const mudarStatus = useMutation({
    mutationFn: (status) => alterarStatusConsulta(id, status),
    onSuccess: (_resultado, status) => {
      recarregarDados()
      setAviso({
        tipo: 'sucesso',
        texto: status === 'realizada' ? 'Consulta marcada como realizada. Agora você pode registrar o prontuário.' : 'Consulta cancelada.',
      })
    },
    onError: (erro) => setAviso({ tipo: 'erro', texto: traduzirErro(erro) }),
    onSettled: () => setConfirmandoCancelamento(false),
  })

  const salvarProntuario = useMutation({
    mutationFn: (dados) => {
      const prontuario = consultaQuery.data.prontuario
      return prontuario ? atualizarProntuario(prontuario.id_prontuario, dados) : criarProntuario(id, dados)
    },
    onSuccess: () => {
      recarregarDados()
      setAviso({ tipo: 'sucesso', texto: 'Prontuário salvo. O tutor já pode lê-lo.' })
    },
  })

  if (consultaQuery.isPending) return <Carregando texto="Carregando consulta…" />
  if (consultaQuery.isError) {
    return <EstadoErro mensagem={traduzirErro(consultaQuery.error)} aoTentarNovamente={consultaQuery.refetch} />
  }

  const consulta = consultaQuery.data

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link to="/admin/consultas" className="text-sm font-semibold text-terracota-700 underline-offset-4 hover:underline">
        ← Consultas da clínica
      </Link>

      {aviso && <Mensagem tipo={aviso.tipo}>{aviso.texto}</Mensagem>}

      <ResumoConsulta consulta={consulta} mostrarTutor />

      {/* Ações de status: só fazem sentido enquanto a consulta está agendada */}
      {consulta.status === 'agendada' && (
        <div className="rounded-xl border border-areia bg-white p-5 sm:p-6">
          <h2 className="font-serif text-xl font-semibold text-musgo-800">Atendimento</h2>
          <p className="mt-1 text-tinta-suave">Depois do atendimento, marque como realizada para registrar o prontuário.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Botao
              onClick={() => mudarStatus.mutate('realizada')}
              carregando={mudarStatus.isPending && mudarStatus.variables === 'realizada'}
              textoCarregando="Salvando…"
            >
              Marcar como realizada
            </Botao>
            <Botao variante="secundario" onClick={() => setConfirmandoCancelamento(true)} disabled={mudarStatus.isPending}>
              Cancelar consulta
            </Botao>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-areia bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl font-semibold text-musgo-800">Prontuário</h2>
        <div className="mt-4">
          {consulta.status === 'realizada' ? (
            <ProntuarioForm
              // a key recria o formulário quando o prontuário passa a existir
              key={consulta.prontuario?.id_prontuario ?? 'novo'}
              valoresIniciais={consulta.prontuario}
              aoSalvar={(dados) => salvarProntuario.mutate(dados)}
              salvando={salvarProntuario.isPending}
              erroServidor={salvarProntuario.error && traduzirErro(salvarProntuario.error)}
              textoBotao={consulta.prontuario ? 'Salvar alterações' : 'Registrar prontuário'}
            />
          ) : (
            <Mensagem tipo="info">
              {consulta.status === 'cancelada'
                ? 'Consultas canceladas não têm prontuário.'
                : 'O prontuário pode ser registrado depois que a consulta for marcada como realizada.'}
            </Mensagem>
          )}
        </div>
      </div>

      <DialogoConfirmacao
        aberto={confirmandoCancelamento}
        titulo="Cancelar esta consulta?"
        textoConfirmar="Cancelar consulta"
        textoCarregando="Cancelando…"
        textoVoltar="Manter consulta"
        carregando={mudarStatus.isPending}
        aoCancelar={() => setConfirmandoCancelamento(false)}
        aoConfirmar={() => mudarStatus.mutate('cancelada')}
      >
        O horário ficará livre para outro agendamento. Esta ação não pode ser desfeita pela aplicação.
      </DialogoConfirmacao>
    </section>
  )
}
