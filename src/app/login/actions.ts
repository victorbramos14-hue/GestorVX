'use server'

import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export async function enviarMagicLink(email: string): Promise<{ erro?: string }> {
  const supabase = await createClient()
  const headersList = await headers()
  const origem = headersList.get('origin') ?? ''

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origem}/auth/callback`,
    },
  })

  if (error) {
    return { erro: error.message }
  }

  return {}
}

export async function sair() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
