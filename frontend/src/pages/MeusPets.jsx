import CabecalhoPagina from '../components/CabecalhoPagina'
import Mensagem from '../components/Mensagem'

// Esqueleto da Etapa 1. O CRUD de pets será construído na Etapa 2.
export default function MeusPets() {
  return (
    <section>
      <CabecalhoPagina titulo="Meus pets" descricao="Cadastre e mantenha os dados dos seus animais." />
      <Mensagem tipo="info">A lista e o cadastro de pets chegam na Etapa 2.</Mensagem>
    </section>
  )
}
