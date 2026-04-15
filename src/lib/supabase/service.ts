import { createClient } from '@supabase/supabase-js'

// Cliente com service role — use APENAS em Server Actions ou Route Handlers
// NUNCA exponha o service role key no cliente
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!

  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY não configurada')

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
