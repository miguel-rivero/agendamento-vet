# database/

O `schema.sql` é executado **uma vez**, em um projeto novo, no **SQL Editor** do Supabase.

Ele contém, nesta ordem:
1. Tabelas `perfis`, `pets`, `veterinarios`, `consultas` e `prontuarios`, com o índice único parcial contra conflito de horário.
2. Funções `is_admin()`, `vet_atendeu_meu_pet()` e `horarios_ocupados()` (`security definer`).
3. Trigger que cria o perfil `usuario` no cadastro e trigger que só permite ao tutor cancelar uma consulta.
4. `enable row level security` e as policies de cada tabela.
5. `GRANT`s para o papel `authenticated` (o `anon` não recebe nada).
6. (Comentado) o comando para promover o primeiro admin.

Referência: `docs/03-modelo-de-dados.md` e `docs/04-permissoes.md`.
