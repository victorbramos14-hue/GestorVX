'use server'

import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { revalidatePath } from 'next/cache'
import type { TaskStatus } from '@/types'

interface AtualizarTarefaInput {
  id: string
  status: TaskStatus
  progress: number
}

export async function atualizarTarefa(dados: AtualizarTarefaInput): Promise<{ erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  // Buscar estado atual para registrar no histórico
  const { data: atual } = await supabase
    .from('tasks')
    .select('status, progress')
    .eq('id', dados.id)
    .single()

  const { error } = await supabase
    .from('tasks')
    .update({ status: dados.status, progress: dados.progress })
    .eq('id', dados.id)

  if (error) return { erro: error.message }

  // Registrar histórico se algo mudou
  if (atual && (atual.status !== dados.status || atual.progress !== dados.progress)) {
    const { data: perfil } = await supabase
      .from('users')
      .select('name')
      .eq('id', user.id)
      .single()

    await supabase.from('task_history').insert({
      task_id: dados.id,
      company_id: companyId,
      user_id: user.id,
      user_name: perfil?.name ?? user.email?.split('@')[0] ?? 'Usuário',
      status_before: atual.status,
      status_after: dados.status,
      progress_before: atual.progress,
      progress_after: dados.progress,
    })
  }

  revalidatePath('/cronograma')
  revalidatePath('/dashboard')
  return {}
}

export async function buscarHistoricoTarefa(taskId: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('task_history')
    .select('id, user_name, status_before, status_after, progress_before, progress_after, created_at')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false })
    .limit(10)

  return data ?? []
}
