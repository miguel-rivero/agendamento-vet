// Grade de horários como botões de rádio (um só pode ser escolhido).
// Usa <fieldset>/<legend> e <input type="radio"> de verdade: funciona com teclado
// (setas) e leitor de tela. O visual de "pílula" vem do Tailwind com "peer".
export default function SeletorHorario({ horarios, valor, aoMudar, erro }) {
  return (
    <fieldset aria-describedby={erro ? 'horario-ajuda' : undefined}>
      <legend className="text-sm font-medium text-tinta">Horário</legend>
      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {horarios.map((horario) => (
          <label key={horario} className="cursor-pointer">
            <input
              type="radio"
              name="horario"
              value={horario}
              checked={valor === horario}
              onChange={() => aoMudar(horario)}
              className="peer sr-only"
            />
            <span className="block rounded-lg border border-borda-campo bg-white py-2 text-center text-sm font-medium text-tinta tabular-nums transition-colors peer-checked:border-musgo-700 peer-checked:bg-musgo-700 peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracota-600 hover:border-musgo-600">
              {horario}
            </span>
          </label>
        ))}
      </div>
      {erro && (
        <p id="horario-ajuda" className="mt-1.5 text-sm text-red-700">
          {erro}
        </p>
      )}
    </fieldset>
  )
}
