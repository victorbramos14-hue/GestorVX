'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import type { MemberType } from '@/types'

interface MembroInput {
  name: string
  role: string
  type: MemberType
  email: string | null
  phone: string | null
}

export async function adicionarMembro(input: MembroInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  const { data: uc } = await supabase
    .from('user_companies')
    .select('role_in_company')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .single()

  if (uc?.role_in_company !== 'admin') return { erro: 'Sem permissão' }

  const { error } = await supabase.from('team_members').insert({
    company_id: companyId,
    ...input,
    email: input.email || null,
    phone: input.phone || null,
  })

  if (error) return { erro: 'Erro ao adicionar membro' }

  revalidatePath('/equipe')
  return { erro: null }
}

export async function editarMembro(id: string, input: MembroInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  const { data: uc } = await supabase
    .from('user_companies')
    .select('role_in_company')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .single()

  if (uc?.role_in_company !== 'admin') return { erro: 'Sem permissão' }

  const { error } = await supabase
    .from('team_members')
    .update({ ...input, email: input.email || null, phone: input.phone || null })
    .eq('id', id)
    .eq('company_id', companyId)

  if (error) return { erro: 'Erro ao salvar membro' }

  revalidatePath('/equipe')
  return { erro: null }
}

export async function removerMembro(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  const { data: uc } = await supabase
    .from('user_companies')
    .select('role_in_company')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .single()

  if (uc?.role_in_company !== 'admin') return { erro: 'Sem permissão' }

  await supabase.from('team_members').delete().eq('id', id).eq('company_id', companyId)

  revalidatePath('/equipe')
  return { erro: null }
}
