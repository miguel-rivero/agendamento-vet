# 5. Telas e Rotas

Todas as rotas ficam dentro de um `Layout` (cabeçalho + menu + `<Outlet />`).

## Públicas
| Rota | Tela | Observação |
|---|---|---|
| `/` | Início | Apresenta o serviço, com botões "Entrar" e "Criar conta" |
| `/entrar` | Login | Se já estiver logado, redireciona para o painel do perfil |
| `/cadastrar` | Cadastro | Nome, e-mail e senha. Nasce `usuario`. |
| `*` | 404 | "Página não encontrada", com link para o início |

## Exigem login (`RotaPrivada`) — telas do tutor
| Rota | Tela | Estados |
|---|---|---|
| `/pets` | Meus pets (lista) | Loading · Erro · Vazio ("Cadastre seu primeiro pet") · Sucesso |
| `/pets/novo` | Formulário de pet (criar) | Salvando · Erro · Sucesso |
| `/pets/:id/editar` | Formulário de pet (editar, **mesmo componente**) | Loading · Erro · Salvando |
| `/consultas` | Minhas consultas (lista, botão Cancelar) | Loading · Erro · Vazio · Sucesso |
| `/consultas/nova` | Agendar consulta | Loading das opções · Erro (ex.: horário ocupado) · Sucesso |
| `/consultas/:id` | Detalhe da consulta + prontuário (leitura) | Loading · Erro · "Prontuário ainda não registrado" |

## Só admin (`RotaAdmin`, exige `perfil === 'admin'`)
| Rota | Tela | Estados |
|---|---|---|
| `/admin/veterinarios` | Lista de veterinários (ativar/desativar, excluir) | Loading · Erro · Vazio · Sucesso |
| `/admin/veterinarios/novo` | Formulário de veterinário (criar) | Salvando · Erro (ex.: CRMV repetido) |
| `/admin/veterinarios/:id/editar` | Formulário de veterinário (editar, **mesmo componente**) | Loading · Erro · Salvando |
| `/admin/consultas` | Todas as consultas, filtro por data e status | Loading · Erro · Vazio · Sucesso |
| `/admin/consultas/:id` | Detalhe: mudar status e criar/editar prontuário | Loading · Erro · Salvando |

## Comportamento de navegação
- Sem login numa rota privada: `<Navigate to="/entrar" replace />`.
- Logado sem ser admin numa rota `/admin/*`: `<Navigate to="/consultas" replace />`.
- Depois do login: o admin vai para `/admin/consultas` e o tutor vai para `/consultas`.
- O menu muda conforme o perfil (renderização condicional), mas isso é só conveniência: **quem protege o dado é o RLS**.
- Toda exclusão pede confirmação antes.
- Telas responsivas: lista em cartões no celular e em tabela no desktop.
