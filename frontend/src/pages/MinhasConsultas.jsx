import CabecalhoPagina from '../components/CabecalhoPagina'
import Mensagem from '../components/Mensagem'
import { useAuth } from '../contexts/useAuth'

// Esqueleto da Etapa 1. Agendamento e lista de consultas chegam na Etapa 2.
export default function MinhasConsultas() {
  const { nome } = useAuth()

  return (
    <section>
      <CabecalhoPagina titulo="Minhas consultas" descricao={`Olá, ${nome}. Aqui você acompanha os atendimentos dos seus pets.`} />
      <Mensagem tipo="info">O agendamento e a lista de consultas chegam na Etapa 2.</Mensagem>
    </section>
  )
}
