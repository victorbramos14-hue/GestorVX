import { redirect } from 'next/navigation'

// Redirecionar raiz para /dashboard (o middleware vai redirecionar para /login se não autenticado)
export default function Home() {
  redirect('/dashboard')
}
