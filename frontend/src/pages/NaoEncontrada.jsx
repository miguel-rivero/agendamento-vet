import { Link } from 'react-router-dom'
import { classesBotao } from '../components/estilos'

// Página 404: a rota path="*" do App.jsx cai aqui quando nenhuma outra combina
export default function NaoEncontrada() {
  return (
    <section className="mx-auto max-w-md py-12 text-center">
      <p className="font-serif text-6xl font-semibold text-terracota-600">404</p>
      <h1 className="mt-4 font-serif text-2xl font-semibold text-musgo-800">Página não encontrada</h1>
      <p className="mt-2 text-tinta-suave">O endereço pode estar errado ou a página mudou de lugar.</p>
      <Link to="/" className={`${classesBotao('primario')} mt-8`}>
        Voltar ao início
      </Link>
    </section>
  )
}
