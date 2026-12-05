# 6. Arquitetura

## Visão geral
```
Navegador (React + Vite, publicado na Vercel)
   │  componentes → hooks do TanStack Query → funções em services/
   ▼
supabase-js (chave publishable)
   ▼
Supabase: Auth (login) + PostgreSQL (tabelas) + RLS (quem pode o quê)
```

**Não há backend próprio:** o Supabase é o backend, e a segurança fica no banco (RLS).

## Stack
| Camada | Tecnologia | Por quê |
|---|---|---|
| Interface | React + Vite (JavaScript) | Visto em aula; o Vite é rápido para desenvolver |
| Estilo | Tailwind v4 (`@tailwindcss/vite`) | Responsividade com classes, sem biblioteca de componentes pronta |
| Rotas | `react-router-dom` | Rotas aninhadas, `Outlet`, `Navigate` |
| Dados | `@tanstack/react-query` | Cache, loading/erro automáticos, `invalidateQueries` |
| Backend | Supabase (`@supabase/supabase-js`) | Auth + Postgres + RLS prontos |
| Entrega | Git, GitHub e Vercel | Versionamento e publicação |

## Pastas do frontend (planejadas)
```
frontend/src/
├── services/     supabaseClient, authService, petsService, veterinariosService,
│                 consultasService, prontuariosService  (lançam o erro: if (error) throw error)
├── contexts/     AuthContext (sessão, perfil, entrar, cadastrar, sair; onAuthStateChange com cleanup)
├── routes/       RotaPrivada, RotaAdmin
├── components/   Layout, Menu, Botao, CampoFormulario, EstadoCarregando, EstadoErro,
│                 EstadoVazio, ConfirmarExclusao, StatusBadge, PetForm, VeterinarioForm
├── pages/        Inicio, Entrar, Cadastrar, NaoEncontrada, MeusPets, PetEditar,
│                 MinhasConsultas, NovaConsulta, ConsultaDetalhe,
│                 admin/Veterinarios, admin/VeterinarioEditar, admin/Consultas, admin/ConsultaAdmin
├── App.jsx       definição das rotas
└── main.jsx      QueryClientProvider (retry: 1) + BrowserRouter + AuthProvider
```

## Regras de código
- Um componente **nunca** chama o Supabase direto: ele usa `services/`.
- Leitura com `useQuery`; gravação com `useMutation` e, em seguida, `invalidateQueries`.
- Chaves de query: `['pets']`, `['veterinarios']`, `['consultas']`, `['consulta', id]`, `['prontuario', idConsulta]`.
- Formulários controlados (`useState`), com um mesmo componente para criar e editar.
- Comentários didáticos em português, ligando ao conteúdo das aulas.
