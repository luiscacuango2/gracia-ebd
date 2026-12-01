import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CarteleraCliente from './CarteleraCliente'

export default async function CarteleraPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 🆕 Traemos los datos necesarios para calcular el ciclo (puntos + premios)
  const { data: ranking } = await supabase
    .from('ninos')
    .select(`
      id, nombres, apellidos, codigo_secreto,
      puntos_ninos (asistencia, comportamiento, versiculo, semanas (fecha)),
      premios_ganados (fecha_ganado, entregado)
    `)
    .eq('activo', true)
    .order('nombres', { ascending: true })

  return <CarteleraCliente rankingInicial={ranking ?? []} />
}