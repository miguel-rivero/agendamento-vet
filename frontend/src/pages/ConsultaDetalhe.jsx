import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import Carregando from '../components/Carregando'
import EstadoErro from '../components/EstadoErro'
import Mensagem from '../components/Mensagem'
import ProntuarioLeitura from '../components/ProntuarioLeitura'
import ResumoConsulta from '../components/ResumoConsulta'
import { buscarConsulta } from '../services/consultasService'
import { traduzirErro } from '../services/erros'

// Mensagem do prontuário conforme o status (renderização condicional)
const avisoSemProntuario = {
  agendada: 'O prontuário fica disponível depois do atendimento.',
  realizada: 'O prontuário desta consulta ainda não foi registrado pela clínica.',
  cancelada: 'Esta consulta foi cancelada, por isso não tem prontuário.',
}

// Detalhe da consulta para o tutor, com o prontuário só para leitura.
// Se a consulta não for dele, o RLS esconde a linha e a tela mostra o erro.
export default function ConsultaDetalhe() {
  const { id } = useParams()

  const consultaQuery = useQuery({
    queryKey: ['consulta', id],
    queryFn: () => buscarConsulta(id),
  })

  if (consultaQuery.isPending) return <Carregando texto="Carregando consulta…" />
  if (consultaQuery.isError) {
    return <EstadoErro mensagem={traduzirErro(consultaQuery.error)} aoTentarNovamente={consultaQuery.refetch} />
  }

  const consulta = consultaQuery.data

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link to="/consultas" className="text-sm font-semibold text-terracota-700 underline-offset-4 hover:underline">
        ← Minhas consultas
      </Link>

      <ResumoConsulta consulta={consulta} />

      <div className="rounded-xl border border-areia bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl font-semibold text-musgo-800">Prontuário</h2>
        <div className="mt-4">
          {consulta.prontuario ? (
            <ProntuarioLeitura prontuario={consulta.prontuario} />
          ) : (
            <Mensagem tipo="info">{avisoSemProntuario[consulta.status]}</Mensagem>
          )}
        </div>
      </div>
    </section>
  )
}
