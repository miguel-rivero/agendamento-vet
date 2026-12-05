import CabecalhoPagina from '../../components/CabecalhoPagina'
import Mensagem from '../../components/Mensagem'

// Esqueleto da Etapa 1 (só admin). O CRUD de veterinários será feito na Etapa 2.
export default function Veterinarios() {
  return (
    <section>
      <CabecalhoPagina titulo="Veterinários" descricao="Equipe disponível para agendamento." />
      <Mensagem tipo="info">O cadastro de veterinários chega na Etapa 2.</Mensagem>
    </section>
  )
}
