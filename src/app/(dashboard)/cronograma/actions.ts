'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { TaskStatus } from '@/types'

interface AtualizarTarefaInput {
  id: string
  status: TaskStatus
  progress: number
}

export async function atualizarTarefa(dados: AtualizarTarefaInput): Promise<{ erro?: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('tasks')
    .update({
      status: dados.status,
      progress: dados.progress,
    })
    .eq('id', dados.id)

  if (error) {
    return { erro: error.message }
  }

  revalidatePath('/cronograma')
  revalidatePath('/dashboard')
  return {}
}
