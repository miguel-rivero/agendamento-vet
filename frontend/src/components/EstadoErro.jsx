import Botao from './Botao'

// Estado de ERRO reutilizável, com botão "Tentar novamente".
// A função recebida em "aoTentarNovamente" costuma ser o refetch do useQuery.
export default function EstadoErro({ mensagem = 'Não foi possível carregar os dados.', aoTentarNovamente }) {
  return (
    <div role="alert" className="mx-auto my-10 max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="font-medium text-red-800">{mensagem}</p>
      {aoTentarNovamente && (
        <Botao variante="secundario" className="mt-4" onClick={() => aoTentarNovamente()}>
          Tentar novamente
        </Botao>
      )}
    </div>
  )
}
