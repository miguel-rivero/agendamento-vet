// Página inicial de cada perfil depois do login
export function caminhoInicial(perfil) {
  return perfil === 'admin' ? '/admin/consultas' : '/consultas'
}
