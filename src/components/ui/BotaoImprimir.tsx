'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function BotaoImprimir({ label = 'Exportar PDF' }: { label?: string }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => window.print()}
      className="gap-1.5 text-muted-foreground hover:text-foreground print:hidden"
    >
      <Printer className="h-4 w-4" />
      {label}
    </Button>
  )
}
