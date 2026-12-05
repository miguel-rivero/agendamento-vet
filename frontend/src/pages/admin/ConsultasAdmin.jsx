import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Botao from '../../components/Botao'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import CampoFormulario from '../../components/CampoFormulario'
import CampoSelect from '../../components/CampoSelect'
import Carregando from '../../components/Carregando'
import EstadoErro from '../../components/EstadoErro'
import EstadoVazio from '../../components/EstadoVazio'
import ItemConsulta from '../../components/ItemConsulta'
import { classesBotao } from '../../components/estilos'
import { listarConsultasAdmin } from '../../services/consultasService'
import { traduzirErro } from '../../services/erros'
import { STATUS_CONSULTA } from '../../utils/constantes'

const filtrosVazios = { data: '', status: '' }

export default function ConsultasAdmin() {
  // State dos filtros. Eles entram na queryKey: mudou o filtro, o TanStack Query busca de novo
  // (e guarda em cache cada combinação já vista).
  const [filtros, setFiltros] = useState(filtrosVazios)
  const temFiltro = Boolean(filtros.data || filtros.status)

  const consultasQuery = useQuery({
    queryKey: ['consultas', 'admin', filtros],
    queryFn: () => listarConsultasAdmin(filtros),
  })

  function atualizarFiltro(campo) {
    return (valor) => setFiltros({ ...filtros, [campo]: valor })
  }

  function renderizarConteudo() {
    if (consultasQuery.isPending) return <Carregando texto="Carregando consultas…" />

    if (consultasQuery.isError) {
      return <EstadoErro mensagem={traduzirErro(consultasQuery.error)} aoTentarNovamente={consultasQuery.refetch} />
    }

    if (consultasQuery.data.length === 0) {
      return temFiltro ? (
        <EstadoVazio titulo="Nenhuma consulta encontrada" texto="Não há consultas com esses filtros.">
          <Botao variante="secundario" onClick={() => setFiltros(filtrosVazios)}>
            Limpar filtros
          </Botao>
        </EstadoVazio>
      ) : (
        <EstadoVazio titulo="Nenhuma consulta ainda" texto="Quando os tutores agendarem, as consultas aparecem aqui." />
      )
    }

    return (
      <>
        <p className="mb-3 text-sm text-tinta-suave" role="status">
          {consultasQuery.data.length} {consultasQuery.data.length === 1 ? 'consulta' : 'consultas'}
        </p>
        <ul className="divide-y divide-areia overflow-hidden rounded-xl border border-areia bg-white">
          {consultasQuery.data.map((consulta) => (
            <ItemConsulta key={consulta.id_consulta} consulta={consulta} mostrarTutor>
              <Link
                to={`/admin/consultas/${consulta.id_consulta}`}
                className={classesBotao(consulta.status === 'agendada' ? 'primario' : 'secundario')}
                aria-label={`Abrir consulta de ${consulta.pets?.nome}`}
              >
                {consulta.status === 'realizada' && !consulta.prontuario ? 'Registrar prontuário' : 'Abrir'}
              </Link>
            </ItemConsulta>
          ))}
        </ul>
      </>
    )
  }

  return (
    <section>
      <CabecalhoPagina titulo="Consultas da clínica" descricao="Abra uma consulta para mudar o status ou registrar o prontuário." />

      {/* Filtros: formulário controlado sem botão de enviar (filtra ao mudar) */}
      <div className="mb-6 grid gap-4 rounded-xl border border-areia bg-white p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-5">
        <CampoFormulario id="filtro-data" rotulo="Data" type="date" valor={filtros.data} aoMudar={atualizarFiltro('data')} />
        <CampoSelect
          id="filtro-status"
          rotulo="Status"
          valor={filtros.status}
          aoMudar={atualizarFiltro('status')}
          opcoes={STATUS_CONSULTA}
          textoVazio="Todos"
        />
        <Botao variante="discreto" onClick={() => setFiltros(filtrosVazios)} disabled={!temFiltro}>
          Limpar filtros
        </Botao>
      </div>

      {renderizarConteudo()}
    </section>
  )
}
