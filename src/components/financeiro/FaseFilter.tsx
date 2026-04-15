'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function FaseFilter() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const fase = searchParams.get('fase') ?? 'todas'

  const atualizar = useCallback(
    (valor: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (valor && valor !== 'todas') {
        params.set('fase', valor)
      } else {
        params.delete('fase')
      }
      router.push(`${pathname}?${params.toString()}`)
    },
    [pathname, router, searchParams]
  )

  return (
    <Select value={fase} onValueChange={atualizar}>
      <SelectTrigger className="h-9 w-40 text-sm">
        <SelectValue placeholder="Todas as fases" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="todas">Todas as fases</SelectItem>
        <SelectItem value="fase2">Fase 2 (M1–M5)</SelectItem>
        <SelectItem value="fase3">Fase 3 (M6–M13)</SelectItem>
      </SelectContent>
    </Select>
  )
}
