import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Handler do redirect após magic link / convite / recuperação de senha
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const type = searchParams.get('type')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Convite de novo usuário — redirecionar para definir senha
      if (type === 'invite') {
        return NextResponse.redirect(`${origin}/auth/definir-senha`)
      }
      // Recuperação de senha — redirecionar para redefinição
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}/auth/redefinir-senha`)
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?erro=auth`)
}
