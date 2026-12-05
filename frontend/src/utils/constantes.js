// Mesmos valores do "check" da coluna pets.especie no schema.sql
export const ESPECIES = [
  { valor: 'cachorro', rotulo: 'Cachorro' },
  { valor: 'gato', rotulo: 'Gato' },
  { valor: 'ave', rotulo: 'Ave' },
  { valor: 'roedor', rotulo: 'Roedor' },
  { valor: 'outro', rotulo: 'Outro' },
]

export function rotuloEspecie(valor) {
  return ESPECIES.find((especie) => especie.valor === valor)?.rotulo ?? valor
}
