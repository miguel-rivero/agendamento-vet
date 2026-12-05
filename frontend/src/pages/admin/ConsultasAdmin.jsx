import CabecalhoPagina from '../../components/CabecalhoPagina'
import Mensagem from '../../components/Mensagem'

// Esqueleto da Etapa 1 (só admin). Lista, filtros, status e prontuário na Etapa 2.
export default function ConsultasAdmin() {
  return (
    <section>
      <CabecalhoPagina titulo="Consultas da clínica" descricao="Todas as consultas, com filtro por data e status." />
      <Mensagem tipo="info">A agenda da clínica chega na Etapa 2.</Mensagem>
    </section>
  )
}
