import { createClient } from '@supabase/supabase-js'

// Variáveis do arquivo .env. O Vite só expõe ao navegador as que começam com VITE_.
const url = import.meta.env.VITE_SUPABASE_URL
const chavePublica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !chavePublica) {
  throw new Error(
    'Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no arquivo frontend/.env e reinicie o "npm run dev".'
  )
}

// Um único cliente para toda a aplicação.
// A chave publishable é pública: quem protege os dados é o RLS no banco.
export const supabase = createClient(url, chavePublica)
