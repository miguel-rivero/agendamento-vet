import { rotuloEspecie } from '../utils/constantes'
import { formatarData } from '../utils/datas'
import { formatarHorario } from '../utils/horarios'
import StatusBadge from './StatusBadge'

// Ficha da consulta (lista de definições <dl>), usada no detalhe do tutor e do admin
export default function ResumoConsulta({ consulta, mostrarTutor = false }) {
  // Lista de pares rótulo/valor, renderizada com .map
  const itens = [
    { rotulo: 'Data', valor: formatarData(consulta.data_consulta) },
    { rotulo: 'Horário', valor: formatarHorario(consulta.horario) },
    { rotulo: 'Pet', valor: `${consulta.pets?.nome} (${rotuloEspecie(consulta.pets?.especie)})` },
    { rotulo: 'Veterinário', valor: `${consulta.veterinarios?.nome} · ${consulta.veterinarios?.especialidade}` },
  ]
  if (mostrarTutor) itens.push({ rotulo: 'Tutor', valor: consulta.pets?.perfis?.nome })

  return (
    <div className="rounded-xl border border-areia bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-semibold text-musgo-800">Dados da consulta</h2>
        <StatusBadge status={consulta.status} />
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {itens.map((item) => (
          <div key={item.rotulo}>
            <dt className="text-sm text-tinta-suave">{item.rotulo}</dt>
            <dd className="font-medium text-tinta">{item.valor}</dd>
          </div>
        ))}
        <div className="sm:col-span-2">
          <dt className="text-sm text-tinta-suave">Motivo</dt>
          <dd className="whitespace-pre-line text-tinta">{consulta.motivo}</dd>
        </div>
      </dl>
    </div>
  )
}
