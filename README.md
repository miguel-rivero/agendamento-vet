# VetAgenda: Agendamento de Consultas Veterinárias

Plataforma web em que tutores cadastram seus pets e agendam consultas em horários livres, e a clínica gerencia veterinários, o andamento das consultas e os prontuários.

Avaliação Prática Individual de Desenvolvimento Front-end · Miguel Angel Ojopi Rivero

**Aplicação publicada:** _link da Vercel (preencher após o deploy)_

## Funcionalidades
- Cadastro, login e logout com Supabase Auth. Todo cadastro nasce com o perfil `usuario`.
- **Tutor:** CRUD dos próprios pets, agendamento com pet próprio e veterinário ativo, escolha apenas entre horários livres, cancelamento de consultas agendadas e leitura dos prontuários.
- **Admin:** CRUD de veterinários (com ativar/desativar), lista de todas as consultas com filtro por data e status, marcação como realizada ou cancelada, e registro e edição de prontuários.
- Telas com estados de carregando, erro (com "Tentar novamente"), lista vazia e sucesso.
- Confirmação antes de excluir ou cancelar, e mensagens claras quando o banco bloqueia uma ação (ex.: pet com consultas).
- Interface responsiva (celular e desktop), com foco visível e campos com `label`.

## Perfis e permissões
| Perfil | Pode |
|---|---|
| `usuario` (tutor) | Gerenciar os próprios pets, agendar e cancelar as próprias consultas e ler os prontuários dos próprios pets |
| `admin` | Gerenciar veterinários, ver todas as consultas, mudar o status e registrar prontuários |

As permissões são garantidas no banco com **Row Level Security (RLS)**, e não apenas escondendo telas. Entre as regras:
- Não pode haver duas consultas ativas para o mesmo veterinário, na mesma data e horário.
- O tutor só pode mudar o status da consulta para `cancelada`.
- Ninguém altera o próprio perfil pela aplicação.

Detalhes em [docs/04-permissoes.md](docs/04-permissoes.md).

## Tecnologias
| Camada | Tecnologia |
|---|---|
| Interface | React 19 + Vite (JavaScript) |
| Estilo | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Rotas | React Router (rotas protegidas por login e por perfil) |
| Dados | TanStack Query (`useQuery`, `useMutation`, `invalidateQueries`) |
| Backend | Supabase: Auth, PostgreSQL, RLS e funções SQL |
| Entrega | Git, GitHub e Vercel |

## Estrutura
```
agendamento-vet/
├── docs/        visão, funcionalidades, modelo de dados, permissões, telas e arquitetura
├── specs/       regras de negócio e especificação de cada etapa
├── database/    schema.sql (tabelas, funções, triggers, RLS e grants)
└── frontend/    aplicação React + Vite
    └── src/
        ├── services/    única camada que acessa o Supabase
        ├── contexts/    AuthContext (sessão, perfil, entrar, cadastrar, sair)
        ├── routes/      RotaPrivada e RotaAdmin
        ├── components/  componentes reutilizáveis (formulários, estados, diálogos)
        └── pages/       uma página por rota
```

## Como rodar localmente
Pré-requisitos: Node.js 20 ou superior e um projeto no [Supabase](https://supabase.com).

1. **Banco de dados:** no Supabase, abra o SQL Editor e execute `database/schema.sql` (uma vez, em um projeto novo).
2. **Autenticação:** em Authentication → Sign In / Providers → Email, desative a confirmação de e-mail, para os testes.
3. **Frontend:**
   ```zsh
   cd frontend
   npm install
   cp .env.example .env
   npm run dev            # http://localhost:5173
   ```
   No `.env`, preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os dados de Project Settings → API Keys. Use **somente a chave publishable**, nunca a `service_role`. O `.env` não vai para o Git.
4. **Primeiro admin:** cadastre-se pela aplicação e rode, no SQL Editor, o `update` comentado no fim do `schema.sql`, trocando o e-mail pelo seu.

### Scripts
| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão de produção localmente |
| `npm run lint` | Verifica o código com o oxlint |

## Deploy na Vercel
1. Importe o repositório do GitHub na Vercel.
2. Configure **Root Directory** = `frontend`, com o preset **Vite**.
3. Em Environment Variables, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. O arquivo `frontend/vercel.json` redireciona todas as rotas para `index.html`. Sem ele, recarregar a página (F5) numa rota como `/pets` daria 404.
5. Depois do deploy, no Supabase, abra Authentication → URL Configuration e cadastre o domínio da Vercel em **Site URL** e **Redirect URLs**.

## Documentação
1. [Visão](docs/01-visao.md)
2. [Funcionalidades](docs/02-funcionalidades.md)
3. [Modelo de dados](docs/03-modelo-de-dados.md)
4. [Permissões](docs/04-permissoes.md)
5. [Telas e rotas](docs/05-telas-e-rotas.md)
6. [Arquitetura](docs/06-arquitetura.md)
7. [Regras de negócio](specs/regras-de-negocio.md)
