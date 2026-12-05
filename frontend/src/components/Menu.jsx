import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'
import { classesBotao } from './estilos'
import IconePata from './IconePata'

// Links de cada perfil (lista renderizada com .map)
const linksPorPerfil = {
  usuario: [
    { para: '/consultas', texto: 'Minhas consultas' },
    { para: '/pets', texto: 'Meus pets' },
  ],
  admin: [
    { para: '/admin/consultas', texto: 'Consultas' },
    { para: '/admin/veterinarios', texto: 'Veterinários' },
  ],
}

// NavLink sabe se a rota está ativa (isActive) e já coloca aria-current="page"
function classeLink({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-musgo-100 text-musgo-800' : 'text-tinta-suave hover:bg-musgo-50 hover:text-musgo-800'
  }`
}

export default function Menu() {
  const { sessao, perfil, nome, sair } = useAuth()
  // State: menu aberto/fechado no celular
  const [aberto, setAberto] = useState(false)
  const navigate = useNavigate()

  // Renderização condicional: o menu muda conforme o perfil.
  // Esconder um link NÃO protege o dado; quem protege é o RLS.
  const links = sessao ? (linksPorPerfil[perfil] ?? []) : []

  function fecharMenu() {
    setAberto(false)
  }

  async function handleSair() {
    fecharMenu()
    try {
      await sair()
    } finally {
      navigate('/', { replace: true })
    }
  }

  return (
    <header className="border-b border-areia bg-white/80">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" onClick={fecharMenu} className="flex items-center gap-2 font-serif text-xl font-semibold text-musgo-800">
          <IconePata className="h-6 w-6 text-terracota-600" />
          VetAgenda
        </Link>

        {/* Botão só aparece no celular (sm:hidden). Evento onClick alterna o state. */}
        <button
          type="button"
          className={`${classesBotao('discreto')} sm:hidden`}
          aria-expanded={aberto}
          aria-controls="menu-principal"
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? 'Fechar' : 'Menu'}
        </button>

        <nav
          id="menu-principal"
          aria-label="Menu principal"
          className={`${aberto ? 'flex' : 'hidden'} w-full flex-col gap-1 border-t border-areia pt-3 sm:flex sm:w-auto sm:flex-row sm:items-center sm:gap-1 sm:border-0 sm:pt-0`}
        >
          {links.map((link) => (
            <NavLink key={link.para} to={link.para} className={classeLink} onClick={fecharMenu}>
              {link.texto}
            </NavLink>
          ))}

          {sessao ? (
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-areia pt-3 sm:mt-0 sm:ml-3 sm:border-0 sm:border-l sm:pt-0 sm:pl-4">
              <span className="text-sm text-tinta-suave">
                {nome}
                {perfil === 'admin' && (
                  <span className="ml-2 rounded-full bg-terracota-100 px-2 py-0.5 text-xs font-semibold text-terracota-700">
                    admin
                  </span>
                )}
              </span>
              <button type="button" onClick={handleSair} className={classesBotao('discreto')}>
                Sair
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/entrar" className={classeLink} onClick={fecharMenu}>
                Entrar
              </NavLink>
              <Link to="/cadastrar" className={`${classesBotao('primario')} sm:ml-1`} onClick={fecharMenu}>
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
