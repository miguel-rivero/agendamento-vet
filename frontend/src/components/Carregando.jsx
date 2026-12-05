// Estado de LOADING reutilizável. role="status" faz o leitor de tela anunciar o texto.
export default function Carregando({ texto = 'Carregando…' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-tinta-suave">
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full motion-reduce:animate-[spin_2s_linear_infinite] border-4 border-musgo-100 border-t-musgo-700"
      />
      <p className="text-sm">{texto}</p>
    </div>
  )
}
