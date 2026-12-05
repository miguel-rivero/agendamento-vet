import { Outlet } from 'react-router-dom'
import Menu from './Menu'

// Layout comum a todas as páginas. O <Outlet /> é onde o React Router
// encaixa a página da rota atual (rotas aninhadas).
export default function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Atalho de acessibilidade: aparece ao navegar com Tab */}
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <Menu />

      <main id="conteudo" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-areia py-6 text-center text-sm text-tinta-suave">
        VetAgenda · Agendamento de consultas veterinárias
      </footer>
    </div>
  )
}
