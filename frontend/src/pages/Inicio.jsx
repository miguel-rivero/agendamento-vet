import { Link } from 'react-router-dom'
import { classesBotao } from '../components/estilos'
import { useAuth } from '../contexts/useAuth'
import { caminhoInicial } from '../routes/caminhos'

// A sequência importa (primeiro o pet, depois o horário), por isso a lista é numerada
const passos = [
  { titulo: 'Cadastre seus pets', texto: 'Nome, espécie, raça e data de nascimento, tudo em um lugar.' },
  { titulo: 'Escolha veterinário e horário', texto: 'Veja os horários livres e marque sem ligar para a clínica.' },
  { titulo: 'Acompanhe o atendimento', texto: 'Cancele se precisar e leia o prontuário depois da consulta.' },
]

export default function Inicio() {
  const { sessao, perfil } = useAuth()

  // No celular: chamada em cima e passos embaixo.
  // No desktop (lg): duas colunas, com os passos ao lado da chamada.
  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:gap-20 lg:py-8">
      <section className="max-w-2xl">
        <h1 className="font-serif text-4xl leading-[1.1] font-semibold tracking-[-0.02em] text-musgo-800 sm:text-5xl lg:text-[3.5rem]">
          A consulta do seu pet, marcada sem fila no telefone.
        </h1>
        <p className="mt-6 max-w-[60ch] text-lg text-tinta-suave">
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
                Criar conta
              </Link>
              <Link to="/entrar" className={classesBotao('secundario')}>
                Já tenho conta
              </Link>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="rounded-2xl border border-areia bg-white p-6 sm:p-8">
        <h2 id="como-funciona" className="font-serif text-2xl font-semibold text-musgo-800">
          Como funciona
        </h2>
        <ol className="mt-6 flex flex-col gap-6">
          {passos.map((passo, indice) => (
            <li key={passo.titulo} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-musgo-50 font-serif text-lg font-semibold text-terracota-700"
              >
                {indice + 1}
              </span>
              <div>
                <h3 className="font-semibold text-tinta">{passo.titulo}</h3>
                <p className="mt-1 text-tinta-suave">{passo.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
