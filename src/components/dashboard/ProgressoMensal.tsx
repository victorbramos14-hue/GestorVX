'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Task } from '@/types'

interface Props {
  tarefas: Task[]
  startDate: string | null
}

interface TooltipPayload {
  name: string
  value: number
  color: string
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-[10px] px-3 py-2 shadow-sm text-sm space-y-1">
      <p className="text-xs text-muted-foreground font-medium">Mês {label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="text-xs">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export function ProgressoMensal({ tarefas, startDate }: Props) {
  // Calcular mês atual do projeto
  let mesAtual = 13
  if (startDate) {
    const diffDias = (new Date().getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
    mesAtual = Math.min(13, Math.max(1, Math.ceil(diffDias / 30)))
  }

  // Para cada mês do projeto, calcular:
  // - planejadas: tarefas cujo max(planned_months) == mes (vence nesse mês)
  // - concluídas: tarefas done cujo max(planned_months) == mes
  const dados = Array.from({ length: 13 }, (_, i) => {
    const mes = i + 1
    const tarefasDoMes = tarefas.filter(t => {
      if (!t.planned_months?.length) return false
      return Math.max(...t.planned_months) === mes
    })
    return {
      mes: `M${mes}`,
      planejadas: tarefasDoMes.length,
      concluidas: tarefasDoMes.filter(t => t.status === 'done').length,
      isFuturo: mes > mesAtual,
    }
  }).filter(d => d.planejadas > 0 || d.concluidas > 0)

  if (dados.length === 0) return null

  return (
    <Card className="rounded-[14px] border border-border shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-medium text-foreground">
          Progresso por Mês
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Tarefas planejadas vs. concluídas por mês do projeto
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados} margin={{ top: 4, right: 8, bottom: 4, left: 0 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="mes"
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={24}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--accent)' }} />
              <Legend
                wrapperStyle={{ fontSize: '11px', color: 'var(--muted-foreground)', paddingTop: '8px' }}
              />
              <Bar dataKey="planejadas" name="Planejadas" fill="var(--muted)" radius={[3, 3, 0, 0]} maxBarSize={20} />
              <Bar dataKey="concluidas" name="Concluídas" fill="#E87A1E" radius={[3, 3, 0, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
