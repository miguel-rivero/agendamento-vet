# database/

O arquivo `schema.sql` será gerado na **Etapa 1**, comentado e explicado antes de ser executado no **SQL Editor** do Supabase.

Ele vai conter, nesta ordem:
1. Tabelas: `perfis`, `pets`, `veterinarios`, `consultas` e `prontuarios`.
2. Função `is_admin()` (`security definer`).
3. Trigger que cria o perfil `usuario` no cadastro.
4. Trigger que só permite ao tutor cancelar uma consulta.
5. Índice único parcial contra conflito de horário.
6. `enable row level security` e as policies de cada tabela.
7. (Comentado) o comando para promover o primeiro admin.

Referência: `docs/03-modelo-de-dados.md` e `docs/04-permissoes.md`.
