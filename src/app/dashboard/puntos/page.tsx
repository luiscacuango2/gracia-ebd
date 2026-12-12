import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PuntosCliente from './cliente'

export default async function PuntosPage({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string }>
}) {
  const supabase = await createClient()
  const { semana: semanaId } = await searchParams

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: yo } = await supabase
    .from('maestros')
    .select('id, rol')
    .eq('correo', user.email)
    .single()

  if (!yo) redirect('/login')

  const esAdmin = yo.rol === 'admin'

  // Cargar todas las semanas
  const { data: semanas } = await supabase
    .from('semanas')
    .select('id, fecha, tema')
    .order('fecha', { ascending: false })

  // 🆕 Lógica para seleccionar la semana actual (vigente)
  let semanaSeleccionada = semanaId

  if (!semanaSeleccionada && semanas && semanas.length > 0) {
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    // Buscar la semana que esté activa (entre el domingo y el sábado)
    const semanaActual = semanas.find((s) => {
      const fechaSemana = new Date(s.fecha + 'T12:00:00')
      fechaSemana.setHours(0, 0, 0, 0)
      const diff = hoy.getTime() - fechaSemana.getTime()
      const diffDias = diff / (1000 * 3600 * 24)
      return diffDias >= 0 && diffDias < 7
    })

    // Si no hay semana activa, tomar la más cercana en el futuro
    semanaSeleccionada = semanaActual?.id || semanas[0]?.id
  }

  // Cargar niños activos
  const { data: ninos } = await supabase
    .from('ninos')
    .select('*')
    .eq('activo', true)
    .order('nombres', { ascending: true })

  // Cargar puntos de la semana seleccionada
  let puntosSemana: any[] = []
  if (semanaSeleccionada) {
    const { data } = await supabase
      .from('puntos_ninos')
      .select('*')
      .eq('semana_id', semanaSeleccionada)
    puntosSemana = data ?? []
  }

  // Verificar si puede editar la semana seleccionada
  let puedeEditar = esAdmin
  if (!esAdmin && semanaSeleccionada) {
    const { data: asignacion } = await supabase
      .from('asignaciones')
      .select('*')
      .eq('semana_id', semanaSeleccionada)
      .maybeSingle()
    puedeEditar = asignacion?.maestro_principal_id === yo.id
  }

  return (
    <PuntosCliente
      semanas={semanas ?? []}
      ninos={ninos ?? []}
      puntosSemana={puntosSemana}
      semanaSeleccionada={semanaSeleccionada ?? ''}
      esAdmin={esAdmin}
      puedeEditar={puedeEditar}
    />
  )
}