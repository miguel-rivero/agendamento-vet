import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Botao from '../components/Botao'
import CabecalhoPagina from '../components/CabecalhoPagina'
import Carregando from '../components/Carregando'
import DialogoConfirmacao from '../components/DialogoConfirmacao'
import EstadoErro from '../components/EstadoErro'
import EstadoVazio from '../components/EstadoVazio'
import ItemConsulta from '../components/ItemConsulta'
import Mensagem from '../components/Mensagem'
import { classesBotao } from '../components/estilos'
import { useAuth } from '../contexts/useAuth'
import { cancelarConsulta, listarMinhasConsultas } from '../services/consultasService'
import { traduzirErro } from '../services/erros'
import { formatarData } from '../utils/datas'
import { formatarHorario } from '../utils/horarios'

export default function MinhasConsultas() {
  const { sessao, nome } = useAuth()
  const userId = sessao.user.id
  const queryClient = useQueryClient()
  const location = useLocation()

  const [aviso, setAviso] = useState(() =>
    location.state?.mensagem ? { tipo: 'sucesso', texto: location.state.mensagem } : null
  )
  const [consultaParaCancelar, setConsultaParaCancelar] = useState(null)

  const consultasQuery = useQuery({
    queryKey: ['consultas', 'minhas', userId],
    queryFn: () => listarMinhasConsultas(userId),
  })

  const cancelamento = useMutation({
    mutationFn: (consulta) => cancelarConsulta(consulta.id_consulta),
    onSuccess: (_resultado, consulta) => {
      // Recarrega as listas e os horários (o horário cancelado fica livre de novo)
      queryClient.invalidateQueries({ queryKey: ['consultas'] })
      queryClient.invalidateQueries({ queryKey: ['horarios-ocupados'] })
      setAviso({
        tipo: 'sucesso',
        texto: `Consulta de ${consulta.pets.nome} em ${formatarData(consulta.data_consulta)} às ${formatarHorario(consulta.horario)} foi cancelada.`,
      })
    },
    onError: (erro) => setAviso({ tipo: 'erro', texto: traduzirErro(erro, { P0001: 'Só é possível cancelar consultas agendadas.' }) }),
    onSettled: () => setConsultaParaCancelar(null),
  })

  const botaoAgendar = (
    <Link to="/consultas/nova" className={classesBotao('primario')}>
      Agendar consulta
    </Link>
  )

  function renderizarConteudo() {
    if (consultasQuery.isPending) return <Carregando texto="Carregando suas consultas…" />

    if (consultasQuery.isError) {
      return <EstadoErro mensagem={traduzirErro(consultasQuery.error)} aoTentarNovamente={consultasQuery.refetch} />
    }

    if (consultasQuery.data.length === 0) {
      return (
        <EstadoVazio titulo="Nenhuma consulta ainda" texto="Escolha o pet, o veterinário e um horário livre para agendar.">
          {botaoAgendar}
        </EstadoVazio>
      )
    }

    return (
      <ul className="divide-y divide-areia overflow-hidden rounded-xl border border-areia bg-white">
        {consultasQuery.data.map((consulta) => (
          <ItemConsulta key={consulta.id_consulta} consulta={consulta}>
            <Link to={`/consultas/${consulta.id_consulta}`} className={classesBotao('secundario')}>
              {consulta.prontuario ? 'Ver prontuário' : 'Detalhes'}
            </Link>
            {/* Renderização condicional: só consultas agendadas podem ser canceladas */}
            {consulta.status === 'agendada' && (
              <Botao variante="discreto" onClick={() => setConsultaParaCancelar(consulta)}>
                Cancelar
              </Botao>
            )}
          </ItemConsulta>
        ))}
      </ul>
    )
  }

  return (
    <section>
      <CabecalhoPagina titulo="Minhas consultas" descricao={`Olá, ${nome}. Aqui você acompanha os atendimentos dos seus pets.`}>
        {consultasQuery.data?.length > 0 && botaoAgendar}
      </CabecalhoPagina>

      {aviso && (
        <div className="mb-6">
          <Mensagem tipo={aviso.tipo}>{aviso.texto}</Mensagem>
        </div>
      )}

      {renderizarConteudo()}

      <DialogoConfirmacao
        aberto={Boolean(consultaParaCancelar)}
        titulo="Cancelar esta consulta?"
        textoConfirmar="Cancelar consulta"
        textoCarregando="Cancelando…"
        textoVoltar="Manter consulta"
        carregando={cancelamento.isPending}
        aoCancelar={() => setConsultaParaCancelar(null)}
        aoConfirmar={() => cancelamento.mutate(consultaParaCancelar)}
      >
        {consultaParaCancelar &&
          `${consultaParaCancelar.pets.nome} · ${formatarData(consultaParaCancelar.data_consulta)} às ${formatarHorario(consultaParaCancelar.horario)}. O horário ficará livre para outra pessoa.`}
      </DialogoConfirmacao>
    </section>
  )
}
