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

// Um único state com o objeto do formulário (alternativa a um useState por campo)
const formularioVazio = { nome: '', email: '', senha: '', confirmacao: '' }

// Validação simples no front, só para ajudar quem digita.
// As regras de verdade (ex.: perfil 'usuario') ficam no banco.
function validar(dados) {
  const erros = {}
  if (dados.nome.trim().length < 2) erros.nome = 'Informe seu nome.'
  if (!dados.email.includes('@')) erros.email = 'Informe um e-mail válido.'
  if (dados.senha.length < 6) erros.senha = 'A senha precisa ter pelo menos 6 caracteres.'
  if (dados.confirmacao !== dados.senha) erros.confirmacao = 'As senhas não são iguais.'
  return erros
}

export default function Cadastrar() {
  const { sessao, perfil, carregando, cadastrar } = useAuth()
  const [dados, setDados] = useState(formularioVazio)
  const [erros, setErros] = useState({})

  const cadastro = useMutation({
    mutationFn: () => cadastrar(dados.nome.trim(), dados.email.trim(), dados.senha),
  })

  // Com a confirmação de e-mail desativada, o cadastro já devolve a sessão
  // e o usuário entra direto. Os dois "if" abaixo cuidam do redirecionamento.
  if (sessao && carregando) return <Carregando texto="Criando sua conta…" />
  if (sessao && perfil) return <Navigate to={caminhoInicial(perfil)} replace />

  // Função que devolve o handler de cada campo (evita repetir código)
  function atualizar(campo) {
    return (valor) => setDados({ ...dados, [campo]: valor })
  }

  function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = validar(dados)
    setErros(novosErros)
    if (Object.keys(novosErros).length === 0) cadastro.mutate()
  }

  // Se a confirmação de e-mail estiver ligada no Supabase, não vem sessão
  const precisaConfirmarEmail = cadastro.isSuccess && !cadastro.data?.session

  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-3xl font-semibold text-musgo-800">Criar conta</h1>
      <p className="mt-1 text-tinta-suave">Cadastre-se para registrar seus pets e agendar consultas.</p>

      {precisaConfirmarEmail ? (
        <div className="mt-8">
          <Mensagem tipo="sucesso">Conta criada! Confirme seu e-mail e depois entre.</Mensagem>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
          <CampoFormulario id="nome" rotulo="Nome" autoComplete="name" valor={dados.nome} aoMudar={atualizar('nome')} erro={erros.nome} />
          <CampoFormulario id="email" rotulo="E-mail" type="email" autoComplete="email" valor={dados.email} aoMudar={atualizar('email')} erro={erros.email} />
          <CampoFormulario
            id="senha"
            rotulo="Senha"
            type="password"
            autoComplete="new-password"
            valor={dados.senha}
            aoMudar={atualizar('senha')}
            erro={erros.senha}
            dica={!erros.senha ? 'Mínimo de 6 caracteres.' : undefined}
          />
          <CampoFormulario
            id="confirmacao"
            rotulo="Confirme a senha"
            type="password"
            autoComplete="new-password"
            valor={dados.confirmacao}
            aoMudar={atualizar('confirmacao')}
            erro={erros.confirmacao}
          />

          <Mensagem tipo="erro">{cadastro.error && traduzirErro(cadastro.error)}</Mensagem>

          <Botao type="submit" carregando={cadastro.isPending} textoCarregando="Criando conta…">
            Criar conta
          </Botao>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-tinta-suave">
        Já tem conta?{' '}
        <Link to="/entrar" className="font-semibold text-terracota-700 underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </section>
  )
}
