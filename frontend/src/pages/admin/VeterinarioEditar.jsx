import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import Carregando from '../../components/Carregando'
import EstadoErro from '../../components/EstadoErro'
import VeterinarioForm from '../../components/VeterinarioForm'
import { traduzirErro } from '../../services/erros'
import { atualizarVeterinario, buscarVeterinario, criarVeterinario } from '../../services/veterinariosService'

// Mesma ideia do PetEditar: /admin/veterinarios/novo cria, /admin/veterinarios/:id/editar edita
export default function VeterinarioEditar() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const veterinarioQuery = useQuery({
    queryKey: ['veterinario', id],
    queryFn: () => buscarVeterinario(id),
    enabled: editando,
  })

  const salvar = useMutation({
    mutationFn: (dados) => (editando ? atualizarVeterinario(id, dados) : criarVeterinario(dados)),
    onSuccess: (vet) => {
      queryClient.invalidateQueries({ queryKey: ['veterinarios'] })
      queryClient.invalidateQueries({ queryKey: ['veterinario', id] })
      navigate('/admin/veterinarios', {
        state: { mensagem: editando ? `${vet.nome} foi atualizado.` : `${vet.nome} foi cadastrado.` },
      })
    },
  })

  if (editando && veterinarioQuery.isPending) return <Carregando texto="Carregando dados do veterinário…" />
  if (editando && veterinarioQuery.isError) {
    return <EstadoErro mensagem={traduzirErro(veterinarioQuery.error)} aoTentarNovamente={veterinarioQuery.refetch} />
  }

  return (
    <section className="mx-auto max-w-xl">
      <CabecalhoPagina
        titulo={editando ? 'Editar veterinário' : 'Cadastrar veterinário'}
        descricao={editando ? undefined : 'Novos veterinários já entram ativos na agenda.'}
      />
      <div className="rounded-xl border border-areia bg-white p-5 sm:p-8">
        <VeterinarioForm
          key={id ?? "novo"} // recria o formulário ao trocar entre criar e editar
          valoresIniciais={editando ? veterinarioQuery.data : undefined}
          aoSalvar={(dados) => salvar.mutate(dados)}
          salvando={salvar.isPending}
          // 23505 = CRMV repetido (unique no banco)
          erroServidor={salvar.error && traduzirErro(salvar.error, { 23505: 'Já existe um veterinário com este CRMV.' })}
          textoBotao={editando ? 'Salvar alterações' : 'Cadastrar veterinário'}
        />
      </div>
    </section>
  )
}
