# Etapa 1 [SEG]: Banco, Auth, Rotas e Layout

Histórias: 1, 2, 3, 4 (ver `docs/02-funcionalidades.md`).

## Entregáveis
1. `database/schema.sql` comentado: 5 tabelas, `is_admin()`, trigger de cadastro, trigger de proteção de consultas, índice único parcial e RLS em todas as tabelas, conforme `docs/04-permissoes.md`.
2. Projeto Supabase configurado: schema executado, confirmação de e-mail desativada e primeiro admin promovido.
3. `frontend/` criado com Vite (React, JavaScript), Tailwind v4, React Router, TanStack Query e supabase-js.
4. `.env` local com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (fora do Git).
5. `services/supabaseClient.js` e `services/authService.js`.
6. `AuthContext`: sessão, perfil, `entrar`, `cadastrar`, `sair`, `onAuthStateChange` com cleanup.
7. `RotaPrivada`, `RotaAdmin`, `Layout` com `Outlet`, menu por perfil e página 404.
8. Telas: Início, Entrar e Cadastrar funcionando. As demais páginas ficam como esqueleto.

## Critérios de aceite
- [ ] Cadastrar uma conta cria uma linha em `perfis` com `perfil = 'usuario'`.
- [ ] Login e logout funcionam, e o menu muda conforme o perfil.
- [ ] Acessar `/pets` deslogado redireciona para `/entrar`.
- [ ] Acessar `/admin/veterinarios` como `usuario` redireciona para `/consultas`.
- [ ] Uma rota inexistente mostra a página 404.
- [ ] `git status` não lista `node_modules`, `dist` nem `.env`.

## Commit sugerido
`feat: etapa 1 - banco com RLS, autenticação, rotas protegidas e layout`
