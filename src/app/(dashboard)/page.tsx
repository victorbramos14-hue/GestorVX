import { redirect } from 'next/navigation'

// Redirecionar raiz do dashboard para /dashboard
export default function Home() {
  redirect('/dashboard')
}
