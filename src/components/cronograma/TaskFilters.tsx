'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CATEGORY_LABELS, type TaskCategory } from '@/types'

export function TaskFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const categoria = searchParams.get('categoria') ?? 'todas'
  const fase = searchParams.get('fase') ?? 'todas'
  const status = searchParams.get('status') ?? 'todos'

  const atualizar = useCallback(
    (chave: string, valor: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (valor) {
        params.set(chave, valor)
      } else {
        params.delete(chave)
      }
      router.push(`${pathname}?${params.toString()}`)
    },
    [pathname, router, searchParams]
  )

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-muted-foreground">Filtrar:</span>

      {/* Frente/Categoria */}
      <Select value={categoria} onValueChange={v => atualizar('categoria', v)}>
        <SelectTrigger className="h-9 w-44 text-sm">
          <SelectValue placeholder="Todas as frentes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas as frentes</SelectItem>
          {(Object.entries(CATEGORY_LABELS) as [TaskCategory, string][]).map(([val, label]) => (
            <SelectItem key={val} value={val}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Fase */}
      <Select value={fase} onValueChange={v => atualizar('fase', v)}>
        <SelectTrigger className="h-9 w-36 text-sm">
          <SelectValue placeholder="Todas as fases" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas as fases</SelectItem>
          <SelectItem value="fase2">Fase 2</SelectItem>
          <SelectItem value="fase3">Fase 3</SelectItem>
        </SelectContent>
      </Select>

      {/* Status */}
      <Select value={status} onValueChange={v => atualizar('status', v)}>
        <SelectTrigger className="h-9 w-40 text-sm">
          <SelectValue placeholder="Todos os status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos os status</SelectItem>
          <SelectItem value="todo">A fazer</SelectItem>
          <SelectItem value="in_progress">Em andamento</SelectItem>
          <SelectItem value="done">Concluído</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
