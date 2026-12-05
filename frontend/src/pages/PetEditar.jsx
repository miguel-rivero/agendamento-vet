import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import CabecalhoPagina from '../components/CabecalhoPagina'
import Carregando from '../components/Carregando'
import EstadoErro from '../components/EstadoErro'
import PetForm from '../components/PetForm'
import { traduzirErro } from '../services/erros'
import { atualizarPet, buscarPet, criarPet } from '../services/petsService'

// Uma página para duas rotas:
//   /pets/novo         → sem :id → CRIAR
//   /pets/:id/editar   → com :id → EDITAR (carrega o pet antes)
export default function PetEditar() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Só busca quando está editando (enabled)
  const petQuery = useQuery({
    queryKey: ['pet', id],
    queryFn: () => buscarPet(id),
    enabled: editando,
  })

  const salvar = useMutation({
    mutationFn: (dados) => (editando ? atualizarPet(id, dados) : criarPet(dados)),
    onSuccess: (pet) => {
      // Marca a lista e o detalhe como desatualizados: o TanStack Query busca de novo
      queryClient.invalidateQueries({ queryKey: ['pets'] })
      queryClient.invalidateQueries({ queryKey: ['pet', id] })
      navigate('/pets', {
        state: { mensagem: editando ? `${pet.nome} foi atualizado.` : `${pet.nome} foi cadastrado.` },
      })
    },
  })

  const titulo = editando ? 'Editar pet' : 'Cadastrar pet'

  if (editando && petQuery.isPending) return <Carregando texto="Carregando dados do pet…" />
  if (editando && petQuery.isError) {
    return <EstadoErro mensagem={traduzirErro(petQuery.error)} aoTentarNovamente={petQuery.refetch} />
  }

  return (
    <section className="mx-auto max-w-xl">
      <CabecalhoPagina titulo={titulo} descricao="Campos marcados como opcionais podem ficar em branco." />
      <div className="rounded-xl border border-areia bg-white p-5 sm:p-8">
        <PetForm
          key={id ?? "novo"} // recria o formulário ao trocar entre criar e editar
          valoresIniciais={editando ? petQuery.data : undefined}
          aoSalvar={(dados) => salvar.mutate(dados)}
          salvando={salvar.isPending}
          erroServidor={salvar.error && traduzirErro(salvar.error)}
          textoBotao={editando ? 'Salvar alterações' : 'Cadastrar pet'}
        />
      </div>
    </section>
  )
}
