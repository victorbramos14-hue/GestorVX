'use client'

import { useState } from 'react'
import { TaskEditModal } from './TaskEditModal'
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  STATUS_LABELS,
  PHASE_LABELS,
  type Task,
  type TaskCategory,
  type TaskPhase,
  type TaskStatus,
} from '@/types'

interface TaskTableProps {
  tarefas: Task[]
  filtroCategoria: string
  filtroFase: string
  filtroStatus: string
}

function badgeStatus(status: TaskStatus) {
  const base = 'inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full'
  if (status === 'done') return `${base} bg-[#2EAD6B]/15 text-[#2EAD6B]`
  if (status === 'in_progress') return `${base} bg-primary/15 text-primary`
  return `${base} bg-muted text-muted-foreground`
}

export function TaskTable({ tarefas, filtroCategoria, filtroFase, filtroStatus }: TaskTableProps) {
  const [tarefaSelecionada, setTarefaSelecionada] = useState<Task | null>(null)
  const [modalAberto, setModalAberto] = useState(false)

  // Aplicar filtros
  const tarefasFiltradas = tarefas.filter(t => {
    if (filtroCategoria && filtroCategoria !== 'todas' && t.category !== filtroCategoria) return false
    if (filtroFase && filtroFase !== 'todas' && t.phase !== filtroFase) return false
    if (filtroStatus && filtroStatus !== 'todos' && t.status !== filtroStatus) return false
    return true
  })

  // Agrupar por categoria
  const categorias = [...new Set(tarefasFiltradas.map(t => t.category))] as TaskCategory[]

  function abrirModal(tarefa: Task) {
    setTarefaSelecionada(tarefa)
    setModalAberto(true)
  }

  if (tarefasFiltradas.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Nenhuma tarefa encontrada com os filtros selecionados.
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        {categorias.map(categoria => {
          const tarefasGrupo = tarefasFiltradas
            .filter(t => t.category === categoria)
            .sort((a, b) => a.number - b.number)

          return (
            <div key={categoria}>
              {/* Cabeçalho do grupo */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[categoria] }}
                />
                <h3 className="text-sm font-medium text-foreground">
                  {CATEGORY_LABELS[categoria]}
                </h3>
                <span className="text-xs text-muted-foreground">
                  ({tarefasGrupo.length})
                </span>
              </div>

              {/* Tabela */}
              <div className="rounded-[10px] border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/40 border-b border-border">
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground w-16">#</th>
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground">Tarefa</th>
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground w-36 hidden md:table-cell">Fase</th>
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground w-32 hidden lg:table-cell">Meses</th>
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground w-32">Status</th>
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground w-28">Progresso</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tarefasGrupo.map((tarefa, idx) => (
                      <tr
                        key={tarefa.id}
                        onClick={() => abrirModal(tarefa)}
                        className={`cursor-pointer transition-colors hover:bg-accent/40 ${
                          idx < tarefasGrupo.length - 1 ? 'border-b border-border' : ''
                        }`}
                      >
                        <td className="py-3 px-4 text-muted-foreground font-medium">
                          {tarefa.number.toFixed(1)}
                        </td>
                        <td className="py-3 px-4 text-foreground">
                          {tarefa.title}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground text-xs hidden md:table-cell">
                          {tarefa.phase === 'fase2' ? 'Fase 2' : 'Fase 3'}
                        </td>
                        <td className="py-3 px-4 hidden lg:table-cell">
                          {tarefa.planned_months.length > 0 ? (
                            <span className="text-xs text-muted-foreground">
                              M{tarefa.planned_months[0]}
                              {tarefa.planned_months.length > 1
                                ? `–M${tarefa.planned_months[tarefa.planned_months.length - 1]}`
                                : ''}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={badgeStatus(tarefa.status)}>
                            {STATUS_LABELS[tarefa.status]}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${tarefa.progress}%`,
                                  backgroundColor: CATEGORY_COLORS[tarefa.category],
                                }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground w-8 text-right">
                              {tarefa.progress}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        })}
      </div>

      <TaskEditModal
        tarefa={tarefaSelecionada}
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
      />
    </>
  )
}
