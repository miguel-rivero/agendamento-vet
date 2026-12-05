import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Botao from '../components/Botao'
import CampoFormulario from '../components/CampoFormulario'
import Carregando from '../components/Carregando'
import Mensagem from '../components/Mensagem'
import { useAuth } from '../contexts/useAuth'
import { caminhoInicial } from '../routes/caminhos'
import { traduzirErro } from '../services/erros'

export default function Entrar() {
  const { sessao, perfil, carregando, entrar } = useAuth()

  // Formulário controlado: cada campo é um state
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')

  // useMutation: para ações que GRAVAM ou mudam algo (aqui, iniciar a sessão).
  // Ele nos dá isPending (enviando) e error (falhou) sem criar mais states.
  const login = useMutation({ mutationFn: () => entrar(email.trim(), senha) })

  // Já logado? Vai direto para a página do perfil.
  if (sessao && carregando) return <Carregando texto="Entrando…" />
  if (sessao && perfil) return <Navigate to={caminhoInicial(perfil)} replace />

  function handleSubmit(evento) {
    evento.preventDefault() // impede o navegador de recarregar a página
    login.mutate()
  }

  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-3xl font-semibold text-musgo-800">Entrar</h1>
      <p className="mt-1 text-tinta-suave">Acesse sua conta para ver pets e consultas.</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <CampoFormulario
          id="email"
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          required
          valor={email}
          aoMudar={setEmail}
        />
        <CampoFormulario
          id="senha"
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          required
          valor={senha}
          aoMudar={setSenha}
        />

        <Mensagem tipo="erro">{login.error && traduzirErro(login.error)}</Mensagem>

        <Botao type="submit" carregando={login.isPending} textoCarregando="Entrando…">
          Entrar
        </Botao>
      </form>

      <p className="mt-6 text-center text-sm text-tinta-suave">
        Ainda não tem conta?{' '}
        <Link to="/cadastrar" className="font-semibold text-terracota-700 underline-offset-4 hover:underline">
          Criar conta
        </Link>
      </p>
    </section>
  )
}
