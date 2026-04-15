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
}

export async function registrarDespesa(input: RegistrarDespesaInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  // Inserir despesa
  const { error: expError } = await supabase.from('expenses').insert({
    company_id: companyId,
    budget_item_id: input.budget_item_id,
    description: input.description,
    amount: input.amount,
    date: input.date,
    proof_url: input.proof_url ?? null,
  })

  if (expError) return { erro: 'Erro ao registrar despesa' }

  // Atualizar paid_amount no item de orçamento
  const { error: updateError } = await supabase.rpc('incrementar_pago', {
    item_id: input.budget_item_id,
    valor: input.amount,
  })

  if (updateError) {
    // Fallback: buscar valor atual e atualizar manualmente
    const { data: item } = await supabase
      .from('budget_items')
      .select('paid_amount')
      .eq('id', input.budget_item_id)
      .single()

    await supabase
      .from('budget_items')
      .update({ paid_amount: (item?.paid_amount ?? 0) + input.amount })
      .eq('id', input.budget_item_id)
  }

  revalidatePath('/financeiro')
  return { erro: null }
}
