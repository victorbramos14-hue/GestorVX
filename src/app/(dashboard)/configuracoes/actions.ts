'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { getUserCompanyId } from '@/lib/supabase/queries'
import type { UserRole } from '@/types'

export async function convidarUsuario({ email, role }: { email: string; role: UserRole }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { erro: 'Não autenticado' }

  const companyId = await getUserCompanyId(supabase, user.id)
  if (!companyId) return { erro: 'Empresa não encontrada' }

  // Verificar se o usuário atual é admin
  const { data: uc } = await supabase
    .from('user_companies')
    .select('role_in_company')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .single()

  if (uc?.role_in_company !== 'admin') return { erro: 'Sem permissão para convidar' }

  // Salvar convite (a trigger usará este registro ao aceitar)
  const { error: inviteError } = await supabase.from('invites').insert({
    company_id: companyId,
    email,
    role,
    invited_by: user.id,
  })

  if (inviteError) {
    if (inviteError.code === '23505') return { erro: 'Este e-mail já possui convite pendente' }
    return { erro: 'Erro ao salvar convite' }
  }

  // Enviar email via Supabase Admin API (requer service role)
  try {
    const service = createServiceClient()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const { error: emailError } = await service.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${appUrl}/auth/callback`,
    })

    if (emailError) {
      await supabase
        .from('invites')
        .delete()
        .eq('email', email)
        .eq('company_id', companyId)
      return { erro: 'Erro ao enviar e-mail de convite' }
    }
  } catch {
    await supabase.from('invites').delete().eq('email', email).eq('company_id', companyId)
    return { erro: 'Serviço de e-mail não configurado (SUPABASE_SERVICE_ROLE_KEY ausente)' }
  }

  revalidatePath('/configuracoes')
  return { erro: null }
}

export async function cancelarConvite(inviteId: string) {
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

  await supabase.from('invites').delete().eq('id', inviteId)

  revalidatePath('/configuracoes')
  return { erro: null }
}
