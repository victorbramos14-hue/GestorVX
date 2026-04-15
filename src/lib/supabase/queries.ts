import type { SupabaseClient } from '@supabase/supabase-js'

// Retorna o company_id vinculado ao usuário autenticado
export async function getUserCompanyId(
  supabase: SupabaseClient,
  userId: string
): Promise<string | undefined> {
  const { data } = await supabase
    .from('user_companies')
    .select('company_id')
    .eq('user_id', userId)
    .single()
  return data?.company_id
}
