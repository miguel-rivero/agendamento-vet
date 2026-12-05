import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Botao from '../../components/Botao'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import Carregando from '../../components/Carregando'
import DialogoConfirmacao from '../../components/DialogoConfirmacao'
import EstadoErro from '../../components/EstadoErro'
import EstadoVazio from '../../components/EstadoVazio'
import Mensagem from '../../components/Mensagem'
import StatusBadge from '../../components/StatusBadge'
import { classesBotao } from '../../components/estilos'
import { traduzirErro } from '../../services/erros'
import { alterarAtivo, excluirVeterinario, listarVeterinarios } from '../../services/veterinariosService'

const mensagemVetComConsultas =
  'Este veterinário tem consultas registradas e não pode ser excluído. Use "Desativar" para tirá-lo da agenda e manter o histórico.'

export default function Veterinarios() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const [aviso, setAviso] = useState(() =>
    location.state?.mensagem ? { tipo: 'sucesso', texto: location.state.mensagem } : null
  )
  const [vetParaExcluir, setVetParaExcluir] = useState(null)

  const veterinariosQuery = useQuery({
    queryKey: ['veterinarios'],
    queryFn: listarVeterinarios,
  })

  // Ativar/desativar
  const alternarAtivo = useMutation({
    mutationFn: (vet) => alterarAtivo(vet.id_veterinario, !vet.ativo),
    onSuccess: (vetAtualizado) => {
      queryClient.invalidateQueries({ queryKey: ['veterinarios'] })
      setAviso({
        tipo: 'sucesso',
        texto: vetAtualizado.ativo
          ? `${vetAtualizado.nome} foi ativado e volta a aparecer no agendamento.`
          : `${vetAtualizado.nome} foi desativado e não aparece mais para novos agendamentos.`,
      })
    },
    onError: (erro) => setAviso({ tipo: 'erro', texto: traduzirErro(erro) }),
  })

  const exclusao = useMutation({
    mutationFn: (vet) => excluirVeterinario(vet.id_veterinario),
    onSuccess: (_resultado, vet) => {
      queryClient.invalidateQueries({ queryKey: ['veterinarios'] })
      setAviso({ tipo: 'sucesso', texto: `${vet.nome} foi excluído.` })
    },
    onError: (erro) => {
      setAviso({ tipo: 'erro', texto: traduzirErro(erro, { 23503: mensagemVetComConsultas }) })
    },
    onSettled: () => setVetParaExcluir(null),
  })

  const botaoNovo = (
    <Link to="/admin/veterinarios/novo" className={classesBotao('primario')}>
      Cadastrar veterinário
    </Link>
  )

  function renderizarConteudo() {
    if (veterinariosQuery.isPending) return <Carregando texto="Carregando veterinários…" />

    if (veterinariosQuery.isError) {
      return <EstadoErro mensagem={traduzirErro(veterinariosQuery.error)} aoTentarNovamente={veterinariosQuery.refetch} />
    }

    if (veterinariosQuery.data.length === 0) {
      return (
        <EstadoVazio titulo="Nenhum veterinário cadastrado" texto="Cadastre a equipe para que os tutores possam agendar consultas.">
          {botaoNovo}
        </EstadoVazio>
      )
    }

    return (
      <ul className="divide-y divide-areia overflow-hidden rounded-xl border border-areia bg-white">
        {veterinariosQuery.data.map((vet) => {
          // Mostra "Salvando…" só no botão do veterinário que está sendo alterado
          const alterandoEste = alternarAtivo.isPending && alternarAtivo.variables?.id_veterinario === vet.id_veterinario

          return (
            <li
              key={vet.id_veterinario}
              className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${vet.ativo ? '' : 'bg-stone-50'}`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-tinta">{vet.nome}</p>
                  <StatusBadge status={vet.ativo ? 'ativo' : 'inativo'} />
                </div>
                <p className="text-sm text-tinta-suave">
                  CRMV {vet.crmv} · {vet.especialidade}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/admin/veterinarios/${vet.id_veterinario}/editar`}
                  className={classesBotao('secundario')}
                  aria-label={`Editar ${vet.nome}`}
                >
                  Editar
                </Link>
                <Botao
                  variante="discreto"
                  onClick={() => alternarAtivo.mutate(vet)}
                  carregando={alterandoEste}
                  textoCarregando="Salvando…"
                  aria-label={`${vet.ativo ? 'Desativar' : 'Ativar'} ${vet.nome}`}
                >
                  {vet.ativo ? 'Desativar' : 'Ativar'}
                </Botao>
                <Botao variante="discreto" onClick={() => setVetParaExcluir(vet)} aria-label={`Excluir ${vet.nome}`}>
                  Excluir
                </Botao>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <section>
      <CabecalhoPagina titulo="Veterinários" descricao="Equipe disponível para agendamento. Inativos não recebem novas consultas.">
        {veterinariosQuery.data?.length > 0 && botaoNovo}
      </CabecalhoPagina>

      {aviso && (
        <div className="mb-6">
          <Mensagem tipo={aviso.tipo}>{aviso.texto}</Mensagem>
        </div>
      )}

      {renderizarConteudo()}

      <DialogoConfirmacao
        aberto={Boolean(vetParaExcluir)}
        titulo={`Excluir ${vetParaExcluir?.nome ?? 'veterinário'}?`}
        carregando={exclusao.isPending}
        aoCancelar={() => setVetParaExcluir(null)}
        aoConfirmar={() => exclusao.mutate(vetParaExcluir)}
      >
        Esta ação não pode ser desfeita. Se ele já tiver consultas, o banco vai recusar; nesse caso, desative-o.
      </DialogoConfirmacao>
    </section>
  )
}
