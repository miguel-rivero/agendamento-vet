# 2. Funcionalidades (histórias de usuário)

**[SEG]** = Etapa 1 (banco, auth, rotas e layout) · **[QUA]** = Etapa 2 (CRUD, estados, visual e deploy)

## Visitante e autenticação
| # | História | Etapa |
|---|---|---|
| 1 | Como **visitante**, quero ver uma página inicial explicando o serviço, para decidir se crio uma conta. | [SEG] |
| 2 | Como **visitante**, quero me cadastrar com nome, e-mail e senha, para começar a agendar. Todo cadastro nasce `usuario`. | [SEG] |
| 3 | Como **usuário cadastrado**, quero entrar e sair da conta, para acessar meus dados com segurança. | [SEG] |
| 4 | Como **usuário logado**, quero ver um menu de acordo com o meu perfil, para encontrar só o que posso usar. | [SEG] |

## Tutor (`usuario`)
| # | História | Etapa |
|---|---|---|
| 5 | Como **tutor**, quero cadastrar, listar, editar e excluir meus pets, para manter os dados deles atualizados. **(CRUD completo 1)** | [QUA] |
| 6 | Como **tutor**, quero agendar uma consulta escolhendo pet, veterinário ativo, data e horário, para garantir o atendimento. | [QUA] |
| 7 | Como **tutor**, quero ver minhas consultas com o status de cada uma, para acompanhar os atendimentos. | [QUA] |
| 8 | Como **tutor**, quero cancelar uma consulta agendada, para liberar o horário quando não puder ir. | [QUA] |
| 9 | Como **tutor**, quero ler o prontuário de uma consulta realizada, para seguir o tratamento indicado. | [QUA] |

## Administrador (`admin`)
| # | História | Etapa |
|---|---|---|
| 10 | Como **admin**, quero cadastrar, listar, editar, desativar e excluir veterinários, para manter a equipe disponível para agendamento. **(CRUD completo 2)** | [QUA] |
| 11 | Como **admin**, quero ver todas as consultas, com filtro por data e status, para organizar a agenda da clínica. | [QUA] |
| 12 | Como **admin**, quero mudar o status de uma consulta (realizada ou cancelada), para registrar o que aconteceu. | [QUA] |
| 13 | Como **admin**, quero registrar e editar o prontuário de uma consulta realizada, para documentar diagnóstico e tratamento. | [QUA] |

**Por quê:** há dois CRUDs completos, um para cada perfil (pets e veterinários). Consultas e prontuários têm CRUD parcial: isso mostra regras de permissão mais ricas sem dobrar o trabalho.
