'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'

interface RegistrarDespesaInput {
  budget_item_id: string
  description: string
  amount: number
  date: string
  proof_url?: string | null
  nf_url?: string | null
}

export async function registrarDespesa(input: RegistrarDespesaInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  // Busca o nome do usuário para gravar quem registrou
  const { data: profile } = await supabase
    .from('users')
    .select('name')
    .eq('id', user.id)
    .single()
  const registered_by = profile?.name ?? user.email ?? user.id

  const { error: expError } = await supabase.from('expenses').insert({
    company_id: companyId,
    budget_item_id: input.budget_item_id,
    description: input.description,
    amount: input.amount,
    date: input.date,
    proof_url: input.proof_url ?? null,
    nf_url: input.nf_url ?? null,
    registered_by,
  })

  if (expError) return { erro: 'Erro ao registrar despesa' }

  // Recalcula paid_amount a partir da soma das despesas (atômico e correto)
  await supabase.rpc('recalcular_pago', { item_id: input.budget_item_id })

  revalidatePath('/financeiro')
  return { erro: null }
}

interface EditarDespesaInput {
  id: string
  budget_item_id: string
  description: string
  amount: number
  date: string
  proof_url?: string | null
  nf_url?: string | null
}

export async function editarDespesa(input: EditarDespesaInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  const { error } = await supabase
    .from('expenses')
    .update({
      description: input.description,
      amount: input.amount,
      date: input.date,
      proof_url: input.proof_url ?? null,
      nf_url: input.nf_url ?? null,
    })
    .eq('id', input.id)
    .eq('company_id', companyId)

  if (error) return { erro: 'Erro ao atualizar despesa' }

  await supabase.rpc('recalcular_pago', { item_id: input.budget_item_id })

  revalidatePath('/financeiro')
  return { erro: null }
}

export async function excluirDespesa(expenseId: string, budgetItemId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId)
    .eq('company_id', companyId)

  if (error) return { erro: 'Erro ao excluir despesa' }

  await supabase.rpc('recalcular_pago', { item_id: budgetItemId })

  revalidatePath('/financeiro')
  return { erro: null }
}
