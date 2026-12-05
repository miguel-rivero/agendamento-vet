import { Link } from 'react-router-dom'
import { classesBotao } from '../components/estilos'
import { useAuth } from '../contexts/useAuth'
import { caminhoInicial } from '../routes/caminhos'

const passos = [
  { titulo: 'Cadastre seus pets', texto: 'Nome, espécie, raça e data de nascimento, tudo em um lugar.' },
  { titulo: 'Escolha veterinário e horário', texto: 'Veja os horários livres e marque sem ligar para a clínica.' },
  { titulo: 'Acompanhe o atendimento', texto: 'Cancele se precisar e leia o prontuário depois da consulta.' },
]

export default function Inicio() {
  const { sessao, perfil } = useAuth()

  return (
    <div className="flex flex-col gap-16">
      <section className="max-w-2xl pt-4">
        <p className="text-sm font-semibold tracking-wide text-terracota-700 uppercase">Clínica veterinária</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight font-semibold text-musgo-800 sm:text-5xl">
          A consulta do seu pet, marcada sem fila no telefone.
        </h1>
        <p className="mt-5 text-lg text-tinta-suave">
          O VetAgenda mostra os horários livres de cada veterinário, guarda o histórico de consultas e deixa o
          prontuário à mão quando você precisar.
        </p>

        {/* Renderização condicional: logado vê um botão, visitante vê outros */}
        <div className="mt-8 flex flex-wrap gap-3">
          {sessao && perfil ? (
            <Link to={caminhoInicial(perfil)} className={classesBotao('primario')}>
              Ir para o painel
            </Link>
          ) : (
            <>
              <Link to="/cadastrar" className={classesBotao('primario')}>
                Criar conta grátis
              </Link>
              <Link to="/entrar" className={classesBotao('secundario')}>
                Já tenho conta
              </Link>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="como-funciona">
        <h2 id="como-funciona" className="font-serif text-2xl font-semibold text-musgo-800">
          Como funciona
        </h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {passos.map((passo, indice) => (
            <li key={passo.titulo} className="border-t-2 border-musgo-700 pt-4">
              <span className="font-serif text-3xl text-terracota-600">{indice + 1}</span>
              <h3 className="mt-2 font-semibold text-tinta">{passo.titulo}</h3>
              <p className="mt-1 text-tinta-suave">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
