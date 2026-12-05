import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Botao from '../components/Botao'
import CabecalhoPagina from '../components/CabecalhoPagina'
import Carregando from '../components/Carregando'
import DialogoConfirmacao from '../components/DialogoConfirmacao'
import EstadoErro from '../components/EstadoErro'
import EstadoVazio from '../components/EstadoVazio'
import Mensagem from '../components/Mensagem'
import { classesBotao } from '../components/estilos'
import { useAuth } from '../contexts/useAuth'
import { traduzirErro } from '../services/erros'
import { excluirPet, listarPets } from '../services/petsService'
import { rotuloEspecie } from '../utils/constantes'
import { calcularIdade } from '../utils/datas'

const mensagemPetComConsultas =
  'Este pet tem consultas registradas e não pode ser excluído. O histórico e os prontuários dele ficam preservados.'

export default function MeusPets() {
  const { sessao } = useAuth()
  const userId = sessao.user.id
  const queryClient = useQueryClient()
  const location = useLocation()

  // Aviso de sucesso/erro no topo. Começa com a mensagem enviada pelo formulário
  // (navigate com state) depois de cadastrar ou editar.
  const [aviso, setAviso] = useState(() =>
    location.state?.mensagem ? { tipo: 'sucesso', texto: location.state.mensagem } : null
  )
  // Pet escolhido para excluir (null = janela de confirmação fechada)
  const [petParaExcluir, setPetParaExcluir] = useState(null)

  // useQuery: LER dados. A queryKey identifica este cache.
  const petsQuery = useQuery({
    queryKey: ['pets', userId],
    queryFn: () => listarPets(userId),
  })

  // useMutation: GRAVAR (excluir). Depois, invalidateQueries manda recarregar a lista.
  const exclusao = useMutation({
    mutationFn: (pet) => excluirPet(pet.id_pet),
    onSuccess: (_resultado, pet) => {
      queryClient.invalidateQueries({ queryKey: ['pets'] })
      setAviso({ tipo: 'sucesso', texto: `${pet.nome} foi excluído.` })
    },
    onError: (erro) => {
      // 23503 = a FK "restrict" do banco bloqueou porque há consultas
      setAviso({ tipo: 'erro', texto: traduzirErro(erro, { 23503: mensagemPetComConsultas }) })
    },
    onSettled: () => setPetParaExcluir(null),
  })

  const botaoNovo = (
    <Link to="/pets/novo" className={classesBotao('primario')}>
      Cadastrar pet
    </Link>
  )

  // Renderização condicional dos 4 estados: Loading, Erro, Vazio e Sucesso
  function renderizarConteudo() {
    if (petsQuery.isPending) return <Carregando texto="Carregando seus pets…" />

    if (petsQuery.isError) {
      return <EstadoErro mensagem={traduzirErro(petsQuery.error)} aoTentarNovamente={petsQuery.refetch} />
    }

    if (petsQuery.data.length === 0) {
      return (
        <EstadoVazio titulo="Nenhum pet cadastrado" texto="Cadastre seu primeiro pet para poder agendar consultas.">
          {botaoNovo}
        </EstadoVazio>
      )
    }

    return (
      <ul className="divide-y divide-areia overflow-hidden rounded-xl border border-areia bg-white">
        {petsQuery.data.map((pet) => {
          const idade = calcularIdade(pet.data_nascimento)
          const detalhes = [rotuloEspecie(pet.especie), pet.raca, idade].filter(Boolean).join(' · ')

          return (
            <li key={pet.id_pet} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <p className="font-semibold text-tinta">{pet.nome}</p>
                <p className="text-sm text-tinta-suave">{detalhes}</p>
              </div>
              <div className="flex gap-2">
                <Link to={`/pets/${pet.id_pet}/editar`} className={classesBotao('secundario')} aria-label={`Editar ${pet.nome}`}>
                  Editar
                </Link>
                <Botao variante="discreto" onClick={() => setPetParaExcluir(pet)} aria-label={`Excluir ${pet.nome}`}>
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
      <CabecalhoPagina titulo="Meus pets" descricao="Cadastre e mantenha os dados dos seus animais.">
        {petsQuery.data?.length > 0 && botaoNovo}
      </CabecalhoPagina>

      {aviso && (
        <div className="mb-6">
          <Mensagem tipo={aviso.tipo}>{aviso.texto}</Mensagem>
        </div>
      )}

      {renderizarConteudo()}

      <DialogoConfirmacao
        aberto={Boolean(petParaExcluir)}
        titulo={`Excluir ${petParaExcluir?.nome ?? 'pet'}?`}
        carregando={exclusao.isPending}
        aoCancelar={() => setPetParaExcluir(null)}
        aoConfirmar={() => exclusao.mutate(petParaExcluir)}
      >
        Esta ação não pode ser desfeita. Pets com consultas registradas não podem ser excluídos.
      </DialogoConfirmacao>
    </section>
  )
}
