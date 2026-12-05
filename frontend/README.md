# VetAgenda · frontend

React + Vite (JavaScript), Tailwind v4, React Router, TanStack Query e Supabase.

## Rodar localmente
```zsh
cd frontend
npm install
cp .env.example .env   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev            # abre em http://localhost:5173
```

## Pastas de `src/`
- `services/`: única camada que fala com o Supabase (lança o erro com `if (error) throw error`)
- `contexts/`: `AuthContext` (sessão, perfil, entrar, cadastrar, sair) e o hook `useAuth`
- `routes/`: `RotaPrivada` (exige login) e `RotaAdmin` (exige perfil admin)
- `components/`: peças reutilizáveis (Layout, Menu, Botao, CampoFormulario, estados de tela)
- `pages/`: uma página por rota
