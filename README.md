# VetAgenda: Agendamento de Consultas Veterinárias

Plataforma web em que tutores cadastram seus pets e agendam consultas, e a clínica gerencia veterinários, consultas e prontuários.

Avaliação Prática Individual de Desenvolvimento Front-end · Miguel Angel Ojopi Rivero

## Perfis
- **usuario (tutor):** gerencia os próprios pets, agenda e cancela consultas, e lê os prontuários.
- **admin:** gerencia veterinários, o status das consultas e os prontuários.

## Stack
React + Vite (JavaScript) · Tailwind v4 · React Router · TanStack Query · Supabase (Auth, PostgreSQL, RLS) · GitHub · Vercel

## Estrutura
```
agendamento-vet/
├── docs/        visão, funcionalidades, modelo de dados, permissões, telas e arquitetura
├── specs/       regras de negócio e especificação de cada etapa
├── database/    schema.sql (tabelas, triggers e RLS)
└── frontend/    aplicação React + Vite
```

## Documentação
1. [Visão](docs/01-visao.md)
2. [Funcionalidades](docs/02-funcionalidades.md)
3. [Modelo de dados](docs/03-modelo-de-dados.md)
4. [Permissões](docs/04-permissoes.md)
5. [Telas e rotas](docs/05-telas-e-rotas.md)
6. [Arquitetura](docs/06-arquitetura.md)

## Como rodar localmente
1. No Supabase, rode `database/schema.sql` no SQL Editor e desative a confirmação de e-mail (Authentication → Sign In / Providers → Email).
2. No terminal:
   ```zsh
   cd frontend
   npm install
   cp .env.example .env   # preencha a URL e a chave publishable do Supabase
   npm run dev            # http://localhost:5173
   ```
3. Cadastre-se pela aplicação e promova o primeiro admin com o comando comentado no fim do `schema.sql`.

## Aplicação publicada
_Link da Vercel, preenchido na Etapa 2._
