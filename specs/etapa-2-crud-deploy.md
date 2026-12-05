# Etapa 2 [QUA]: CRUD, Estados, Visual, GitHub e Vercel

Histórias: 5 a 13 (ver `docs/02-funcionalidades.md`).

## Entregáveis
1. Services de pets, veterinários, consultas e prontuários (`if (error) throw error`).
2. CRUD completo de **pets** (tutor) e de **veterinários** (admin), com o mesmo formulário para criar e editar e confirmação antes de excluir.
3. Agendamento, lista e cancelamento de consultas (tutor); lista com filtro e mudança de status (admin).
4. Prontuário: formulário do admin e leitura do tutor.
5. Toda tela com dados mostra **Loading, Erro (com "Tentar novamente"), Vazio e Sucesso**.
6. `QueryClient` com `retry: 1` e `invalidateQueries` após cada gravação.
7. Direção visual definida com `/impeccable`, registrada em `docs/design.md`, aplicada com Tailwind, e auditoria antes do deploy.
8. Repositório no GitHub e deploy na Vercel (Root Directory `frontend`, variáveis `VITE_`, `frontend/vercel.json` com rewrite para `/index.html`).
9. Domínio da Vercel cadastrado em Site URL e Redirect URLs no Supabase Auth.

## Critérios de aceite
- [ ] O tutor A não vê os pets nem as consultas do tutor B (testar com duas contas).
- [ ] Agendar no mesmo veterinário, data e horário de outra consulta ativa mostra um erro amigável.
- [ ] Excluir um pet com consultas mostra uma mensagem amigável, e o pet continua lá.
- [ ] O tutor consegue cancelar, mas não consegue mudar a consulta para `realizada`.
- [ ] O veterinário desativado some da lista de agendamento do tutor.
- [ ] Apertar F5 em `/pets` na Vercel não dá 404.
- [ ] O layout funciona no celular e no desktop, e os campos têm `label` e foco visível.

## Commit sugerido
`feat: etapa 2 - CRUD, estados de tela, visual e deploy`
