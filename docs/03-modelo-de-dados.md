# 3. Modelo de Dados

Convenções:
- Chaves `bigint generated always as identity` (números simples de ler).
- Datas de registro em `timestamptz`.
- Valores fixos com `check`, que é mais simples de explicar do que `enum`.

## `perfis`: uma linha por conta, criada por trigger no cadastro
| Coluna | Tipo | Regra |
|---|---|---|
| id_perfil | bigint identity | PK |
| user_id | uuid | `not null`, `unique`, FK → `auth.users(id)` `on delete cascade` |
| nome | text | `not null` |
| perfil | text | `not null default 'usuario'`, `check (perfil in ('admin','usuario'))` |
| created_at | timestamptz | `default now()` |

## `pets`: pertence a um tutor
| Coluna | Tipo | Regra |
|---|---|---|
| id_pet | bigint identity | PK |
| user_id | uuid | `not null default auth.uid()`, FK → `perfis(user_id)` `on delete cascade` |
| nome | text | `not null` |
| especie | text | `not null`, `check (especie in ('cachorro','gato','ave','roedor','outro'))` |
| raca | text | opcional |
| data_nascimento | date | opcional, não pode ser futura |
| created_at | timestamptz | `default now()` |

## `veterinarios`: cadastro mantido pelo admin
| Coluna | Tipo | Regra |
|---|---|---|
| id_veterinario | bigint identity | PK |
| nome | text | `not null` |
| crmv | text | `not null`, `unique` (ex.: "SP-12345") |
| especialidade | text | `not null` |
| ativo | boolean | `not null default true` |
| created_at | timestamptz | `default now()` |

## `consultas`: liga pet e veterinário
| Coluna | Tipo | Regra |
|---|---|---|
| id_consulta | bigint identity | PK |
| id_pet | bigint | `not null`, FK → `pets` `on delete restrict` |
| id_veterinario | bigint | `not null`, FK → `veterinarios` `on delete restrict` |
| data_consulta | date | `not null` |
| horario | time | `not null`, de 30 em 30 min, das 08:00 às 17:30 |
| motivo | text | `not null` |
| status | text | `not null default 'agendada'`, `check (status in ('agendada','realizada','cancelada'))` |
| created_at | timestamptz | `default now()` |

**Conflito de horário:** um índice único parcial em `(id_veterinario, data_consulta, horario) where status <> 'cancelada'`. Uma consulta cancelada libera o horário.

## `prontuarios`: no máximo um por consulta
| Coluna | Tipo | Regra |
|---|---|---|
| id_prontuario | bigint identity | PK |
| id_consulta | bigint | `not null`, `unique`, FK → `consultas` `on delete cascade` |
| diagnostico | text | `not null` |
| observacao | text | opcional |
| tratamento | text | opcional |
| created_at | timestamptz | `default now()` |

## Relacionamentos
- **perfis 1:N pets**: um tutor tem vários pets.
- **pets 1:N consultas**: um pet tem várias consultas (é o 1:N exigido).
- **veterinarios 1:N consultas**: um veterinário atende várias consultas.
- **consultas 1:0..1 prontuarios**: o `unique` em `id_consulta` garante no máximo um prontuário.

```mermaid
erDiagram
    PERFIS ||--o{ PETS : "possui"
    PETS ||--o{ CONSULTAS : "tem"
    VETERINARIOS ||--o{ CONSULTAS : "atende"
    CONSULTAS ||--o| PRONTUARIOS : "gera"

    PERFIS {
        bigint id_perfil PK
        uuid user_id UK "FK auth.users"
        text nome
        text perfil "admin | usuario"
        timestamptz created_at
    }
    PETS {
        bigint id_pet PK
        uuid user_id FK
        text nome
        text especie
        text raca
        date data_nascimento
    }
    VETERINARIOS {
        bigint id_veterinario PK
        text nome
        text crmv UK
        text especialidade
        boolean ativo
    }
    CONSULTAS {
        bigint id_consulta PK
        bigint id_pet FK
        bigint id_veterinario FK
        date data_consulta
        time horario
        text motivo
        text status "agendada | realizada | cancelada"
    }
    PRONTUARIOS {
        bigint id_prontuario PK
        bigint id_consulta FK,UK
        text diagnostico
        text observacao
        text tratamento
    }
```

## Decisões confirmadas
- **3 status:** `agendada`, `realizada` e `cancelada`.
- **Pet com consultas não pode ser excluído** (`restrict`): o histórico e os prontuários ficam preservados, e o front mostra uma mensagem amigável.
- **Veterinário com consultas também não pode ser excluído:** o caminho é desativá-lo (`ativo = false`).
- **Horários fixos** de 30 em 30 minutos, das 08:00 às 17:30. Não é permitido agendar em data passada.
