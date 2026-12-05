import { createContext, useContext } from 'react'

// Context API: guarda os dados de login num lugar só, e qualquer componente
// lê com useAuth(), sem precisar passar props por vários níveis ("prop drilling").
export const AuthContext = createContext(null)

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth precisa estar dentro de <AuthProvider>.')
  }
  return contexto
}
