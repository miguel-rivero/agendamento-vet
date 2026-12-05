import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import './index.css'

// TanStack Query: um "QueryClient" guarda o cache de todas as consultas ao banco.
// retry: 1 → se uma leitura falhar, tenta de novo só uma vez antes de mostrar o erro.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1 },
  },
})

// Ordem dos provedores importa:
//   QueryClientProvider (cache) → BrowserRouter (rotas) → AuthProvider (usa useQuery) → App
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
