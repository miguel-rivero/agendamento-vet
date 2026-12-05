# 1. Visão do Projeto

**Projeto:** VetAgenda: Plataforma de Agendamento de Consultas Veterinárias
**Aluno:** Miguel Angel Ojopi Rivero · Avaliação Prática Individual de Desenvolvimento Front-end

## Problema (em uma frase)
Tutores de pets marcam consultas por telefone ou WhatsApp, sem ver horários livres e sem histórico organizado. A clínica não tem um lugar central para controlar a agenda dos veterinários.

## Público
| Perfil | Quem é | Onde usa |
|---|---|---|
| `usuario` (tutor) | A pessoa que cuida do animal | Principalmente no celular |
| `admin` | Recepção ou gestão da clínica | Principalmente no desktop |

## Fluxo de concepção
`IDEIA → PROBLEMA → USUÁRIOS → PERFIS → FUNCIONALIDADES → ENTIDADES → RELACIONAMENTOS → PERMISSÕES → TELAS → ARQUITETURA`

| Passo | Decisão |
|---|---|
| Ideia | Agendar consultas veterinárias online |
| Problema | Agenda desorganizada e sem histórico |
| Usuários | Tutores e equipe da clínica |
| Perfis | `usuario` e `admin` |
| Funcionalidades | Ver [02-funcionalidades.md](02-funcionalidades.md) |
| Entidades e relacionamentos | Ver [03-modelo-de-dados.md](03-modelo-de-dados.md) |
| Permissões | Ver [04-permissoes.md](04-permissoes.md) |
| Telas | Ver [05-telas-e-rotas.md](05-telas-e-rotas.md) |
| Arquitetura | Ver [06-arquitetura.md](06-arquitetura.md) |

## Fora do escopo
- Login próprio para veterinários (o veterinário é só um cadastro).
- Pagamentos, notificações por e-mail ou WhatsApp e lembretes.
- Agenda individual por veterinário (folgas, horários diferentes).
- Remarcação: para mudar a data, o tutor cancela e agenda de novo.
- Upload de fotos, exames ou anexos.
- Várias clínicas ou unidades.

**Por quê:** cada item traria mais telas, tabelas ou integrações. O núcleo avaliado (auth, perfis, CRUD, RLS e TanStack Query) fica completo sem eles.
