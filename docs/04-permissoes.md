# 4. Permissões (matriz entidade × ação × perfil)

> **Lembrete importante:** esconder um link e proteger uma rota no React **não protege o dado**. Qualquer pessoa pode chamar a API do Supabase direto com a chave pública. Quem protege é o **RLS** (Row Level Security) no PostgreSQL.

## Peças de segurança no banco
| Peça | Para que serve |
|---|---|
| `alter table ... enable row level security` | Em **todas** as tabelas. Sem uma policy que permita, nada é liberado. |
| `is_admin()` (`security definer`) | Diz se `auth.uid()` é admin. Por ser `security definer`, lê `perfis` sem cair no RLS da própria tabela, o que evita recursão infinita. |
| Trigger `handle_new_user` | Cria a linha em `perfis` (sempre `usuario`) quando alguém se cadastra em `auth.users`. |
| Índice único parcial em `consultas` | Impede duas consultas ativas no mesmo veterinário, data e horário. |
| Trigger de proteção em `consultas` | Se quem altera não é admin, só aceita `status` de `agendada` para `cancelada`, sem mudar nenhuma outra coluna. A RLS filtra **linhas**, não **colunas**, por isso esse trigger é necessário. |
| `vet_atendeu_meu_pet(veterinario)` (`security definer`) | Diz se o veterinário já atendeu algum pet do usuário logado. É usada na policy de `veterinarios` no lugar de consultar `consultas` direto, o que quebra o ciclo `consultas → veterinarios → consultas` ("infinite recursion detected in policy"). |
| `horarios_ocupados(veterinario, data)` (`security definer`) | Devolve só os horários ocupados (sem dados pessoais), para o tutor ver os horários livres. Ele não enxerga as consultas de outros tutores. |
| `GRANT`s | Dizem o que a API (`authenticated`) pode **tentar** em cada tabela. O RLS decide **em quais linhas**. O `anon` (sem login) não recebe nada. |

Legenda: ✅ permitido · ❌ negado · "próprio" = linha ligada a `auth.uid()`

## perfis
| Ação | usuario | admin | Como o banco garante |
|---|---|---|---|
| SELECT | ✅ só o próprio | ✅ todos | `user_id = auth.uid() or is_admin()` |
| INSERT | ❌ | ❌ | Sem policy. Só o trigger `security definer` insere. |
| UPDATE | ❌ | ❌ | Sem policy, então ninguém muda o `perfil` pela API. O 1º admin é promovido no SQL Editor. |
| DELETE | ❌ | ❌ | Sem policy. Apaga junto com `auth.users` (`cascade`). |

## pets
| Ação | usuario | admin | Como o banco garante |
|---|---|---|---|
| SELECT | ✅ próprios | ✅ todos (para ver nas consultas) | `user_id = auth.uid() or is_admin()` |
| INSERT | ✅ próprio | ❌ | `with check (user_id = auth.uid())` |
| UPDATE | ✅ próprios | ❌ | `using` e `with check (user_id = auth.uid())` |
| DELETE | ✅ próprios, sem consultas | ❌ | `using (user_id = auth.uid())` e FK `restrict` |

## veterinarios
| Ação | usuario | admin | Como o banco garante |
|---|---|---|---|
| SELECT | ✅ ativos + os que já atenderam seus pets | ✅ todos | `ativo or is_admin() or vet_atendeu_meu_pet(id_veterinario)`, para o histórico continuar mostrando o nome |
| INSERT | ❌ | ✅ | `with check (is_admin())` |
| UPDATE (inclui desativar) | ❌ | ✅ | `using (is_admin())` |
| DELETE | ❌ | ✅ sem consultas | `using (is_admin())` e FK `restrict` |

## consultas
| Ação | usuario | admin | Como o banco garante |
|---|---|---|---|
| SELECT | ✅ dos próprios pets | ✅ todas | `is_admin() or exists (pet do usuário)` |
| INSERT | ✅ pet próprio, veterinário ativo, data ≥ hoje, status `agendada` | ❌ | `with check` com essas 4 condições. O conflito de horário é barrado pelo índice único. |
| UPDATE | ✅ só cancelar (`agendada` → `cancelada`) | ✅ mudar status | Policy: dono do pet ou admin. Trigger: se não for admin, só o status pode mudar, e só para `cancelada`. |
| DELETE | ❌ | ❌ | Sem policy. Consulta não se apaga, se cancela (preserva o histórico). |

## prontuarios
| Ação | usuario | admin | Como o banco garante |
|---|---|---|---|
| SELECT | ✅ dos próprios pets | ✅ todos | `is_admin() or exists (consulta → pet do usuário)` |
| INSERT | ❌ | ✅ só em consulta `realizada` | `with check (is_admin() and exists (consulta realizada))` |
| UPDATE | ❌ | ✅ | `using (is_admin())` |
| DELETE | ❌ | ✅ | `using (is_admin())` |

## Observações
- O SQL Editor do Supabase roda como dono do banco e **ignora o RLS**. Por isso a promoção do 1º admin é feita lá.
- O frontend usa só a chave **publishable**, nunca a `service_role`.
- Para os testes, a confirmação de e-mail fica **desativada** no Auth, porque o envio padrão tem limite por hora.
