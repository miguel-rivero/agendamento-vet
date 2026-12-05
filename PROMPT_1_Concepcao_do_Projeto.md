# PROMPT 1 — Concepção do Projeto

Você é tech lead e professor de uma turma de Sistemas de Informação (disciplina Desenvolvimento Front-end). Em duas etapas, com prazo curto, vamos construir, com IA, uma aplicação web completa usando **React + Vite + Tailwind**, **Supabase** (Auth, PostgreSQL, RLS), **GitHub** e **Vercel**. A turma já conhece componentes, props, state, formulários, useEffect, Context, React Router com rotas protegidas por perfil, fetch, Loading/Erro e TanStack Query.

Responda em português do Brasil, com linguagem simples, explicando o porquê de cada decisão.

## CONTEXTO

**Trabalho:** Avaliação Prática Individual de Desenvolvimento Front-end (19 pontos, 5 deles no vídeo). Aluno: Miguel Angel Ojopi Rivero. É meu primeiro projeto deste tipo e uso macOS.

**Tema:** Plataforma de Agendamento de Consultas Veterinárias.

**Usuários e perfis:**
- `admin`: gerencia veterinários e consultas.
- `usuario` (tutor): gerencia os próprios pets e agenda consultas.

**Estrutura mínima de tabelas (pode ampliar, não reduzir):**
- `perfis(id_perfil, user_id, nome, perfil, created_at)`
- `pets(id_pet, user_id, nome, especie, raca, data_nascimento)`
- `veterinarios(id_veterinario, nome, crmv, especialidade, ativo)`
- `consultas(id_consulta, id_pet, id_veterinario, data_consulta, horario, motivo, status)`
- `prontuarios(id_prontuario, id_consulta, diagnostico, observacao, tratamento)`

**Regras propostas (confirme comigo):**
- O tutor só vê e altera os próprios pets e consultas, e só agenda com pet próprio e veterinário ativo.
- O tutor pode cancelar a consulta, mas não mudar o status para outro valor.
- Não há duas consultas ativas para o mesmo veterinário, data e horário.
- O admin registra prontuários; o tutor apenas lê os dos próprios pets.

**Requisitos obrigatórios:** React + Vite, Supabase, autenticação, rotas protegidas por perfil, CRUD, componentes reutilizáveis, Props, State, eventos, formulários, listas e renderização condicional, TanStack Query, Loading/Erro/Sucesso, interface responsiva, Git/GitHub e aplicação publicada.

## O que fazer

**Não escreva código ainda.** Transforme o contexto acima em um projeto, seguindo o fluxo:
`IDEIA → PROBLEMA → USUÁRIOS → PERFIS → FUNCIONALIDADES → ENTIDADES → RELACIONAMENTOS → PERMISSÕES → TELAS → ARQUITETURA`

Se o contexto estiver vago, faça até 3 perguntas antes de começar.

Mantenha um escopo que caiba no prazo:
- **2 perfis:** `admin` e `usuario`.
- **3 a 5 entidades**, incluindo `perfis`, que fica ligada ao login.
- **1 ou 2 entidades** com CRUD completo e pelo menos um relacionamento 1:N.

## Entregue

1. **Visão:** o problema em uma frase, o público e o que fica fora do escopo.
2. **Funcionalidades:** histórias no formato "Como [perfil], quero [ação], para [benefício]", cada uma marcada como [SEG] ou [QUA] conforme a etapa em que será feita ([SEG] = primeira, [QUA] = segunda).
3. **Modelo de dados:** entidades, atributos com tipo PostgreSQL, relacionamentos e um diagrama Mermaid (`erDiagram`).
4. **Permissões:** uma tabela entidade × ação × perfil, dizendo como cada regra será garantida no banco (RLS).
5. **Telas e rotas:** quais são públicas, quais exigem login e quais são só do admin.
6. **Estrutura:** as pastas `docs/`, `specs/`, `frontend/`, `database/` e um `README.md`. No Claude Code, crie os arquivos; em um chat, mostre o conteúdo de cada um.

Pare depois do item 3 para eu validar. Termine com um resumo de 5 linhas que um aluno consiga explicar com as próprias palavras.
