import { formatarData } from '../utils/datas'
import { formatarHorario } from '../utils/horarios'
import StatusBadge from './StatusBadge'

// Uma linha da lista de consultas, usada pelo tutor e pelo admin.
// Props: consulta, mostrarTutor (só o admin vê o nome do tutor) e
// children = botões de ação (cada página decide quais mostrar).
export default function ItemConsulta({ consulta, mostrarTutor = false, children }) {
  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex gap-4">
        {/* Data em destaque, como numa agenda */}
        <div className="w-24 shrink-0 tabular-nums">
          <p className="font-semibold text-tinta">{formatarData(consulta.data_consulta)}</p>
          <p className="text-sm text-tinta-suave">{formatarHorario(consulta.horario)}</p>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-tinta">{consulta.pets?.nome}</p>
            <StatusBadge status={consulta.status} />
          </div>
          <p className="text-sm text-tinta-suave">
            {consulta.veterinarios?.nome} · {consulta.veterinarios?.especialidade}
          </p>
          {mostrarTutor && <p className="text-sm text-tinta-suave">Tutor: {consulta.pets?.perfis?.nome}</p>}
          <p className="mt-1 line-clamp-2 text-sm text-tinta">{consulta.motivo}</p>
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2 sm:shrink-0">{children}</div>}
    </li>
  )
}
