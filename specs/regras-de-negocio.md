# Regras de Negócio (confirmadas)

| # | Regra | Onde é garantida |
|---|---|---|
| RN01 | Todo cadastro nasce com perfil `usuario`. | Trigger `handle_new_user` + `default 'usuario'` |
| RN02 | O primeiro admin é promovido manualmente via SQL. | SQL Editor do Supabase |
| RN03 | Ninguém altera o próprio `perfil` pela aplicação. | `perfis` sem policy de UPDATE |
| RN04 | O tutor só vê e altera os próprios pets. | RLS em `pets` (`user_id = auth.uid()`) |
| RN05 | Pet com consultas não pode ser excluído. | FK `on delete restrict` + mensagem no front |
| RN06 | O tutor só agenda com pet próprio e veterinário ativo. | RLS `with check` no INSERT de `consultas` |
| RN07 | Não se agenda em data passada. | RLS `with check` (`data_consulta >= current_date`) + `min` no input |
| RN08 | Horários de 30 em 30 min, das 08:00 às 17:30. | `check` em `consultas.horario` + lista fixa no front |
| RN09 | Não há duas consultas ativas no mesmo veterinário, data e horário. | Índice único parcial (`status <> 'cancelada'`) |
| RN10 | Status possíveis: `agendada`, `realizada` e `cancelada`. Toda consulta nasce `agendada`. | `check` + `default` |
| RN11 | O tutor só pode cancelar (`agendada` → `cancelada`), sem alterar outros campos. | Trigger de proteção em `consultas` |
| RN12 | O admin altera o status de qualquer consulta. | RLS UPDATE com `is_admin()` |
| RN13 | Consulta não é excluída, é cancelada. | `consultas` sem policy de DELETE |
| RN14 | Veterinário com consultas não é excluído, é desativado. | FK `restrict` + campo `ativo` |
| RN15 | Só o admin registra e edita prontuários, e só em consulta `realizada`. | RLS em `prontuarios` |
| RN16 | Cada consulta tem no máximo um prontuário. | `unique (id_consulta)` |
| RN17 | O tutor lê apenas os prontuários dos próprios pets. | RLS SELECT via consulta → pet |
| RN18 | O CRMV é único. | `unique (crmv)` |
| RN19 | O tutor vê quais horários estão ocupados, sem ver de quem são. | Função `horarios_ocupados` (`security definer`) |
| RN20 | Um veterinário desativado continua aparecendo no histórico de quem já foi atendido por ele. | RLS SELECT em `veterinarios` + função `vet_atendeu_meu_pet` (`security definer`) |
