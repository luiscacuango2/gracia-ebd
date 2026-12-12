'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function guardarPuntosSemana({
  semanaId,
  puntos,
}: {
  semanaId: string
  puntos: Array<{
    nino_id: string
    asistencia: boolean
    comportamiento: boolean
    versiculo: boolean
    observacion?: string
  }>
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { exito: false, mensaje: 'No autenticado' }
  }

  const { data: maestro } = await supabase
    .from('maestros')
    .select('id, rol')
    .eq('correo', user.email)
    .single()

  if (!maestro) {
    return { exito: false, mensaje: 'Maestro no encontrado' }
  }

  // Verificar si es admin o el maestro principal de esa semana
  const { data: asignacion } = await supabase
    .from('asignaciones')
    .select('*')
    .eq('semana_id', semanaId)
    .maybeSingle()

  const esAdmin = maestro.rol === 'admin'
  const esPrincipal = asignacion?.maestro_principal_id === maestro.id

  if (!esAdmin && !esPrincipal) {
    return {
      exito: false,
      mensaje: 'Solo el maestro principal o el administrador pueden registrar puntos.',
    }
  }

  // 🆕 Obtener los registros existentes en esta semana
  const { data: registrosExistentes } = await supabase
    .from('puntos_ninos')
    .select('nino_id, asistencia, comportamiento, versiculo, observacion, maestro_registro_id')
    .eq('semana_id', semanaId)

  // Crear un mapa para comparar fácilmente
  const mapaExistentes = new Map<string, any>()
  registrosExistentes?.forEach((r) => {
    mapaExistentes.set(r.nino_id, r)
  })

  // 🆕 Filtrar solo los registros que realmente cambiaron
  const datosParaGuardar = puntos
    .map((p) => {
      const existente = mapaExistentes.get(p.nino_id)

      // Si no existe, es un registro nuevo. Usamos el maestro actual.
      if (!existente) {
        return {
          nino_id: p.nino_id,
          semana_id: semanaId,
          maestro_registro_id: maestro.id, // Nuevo registro = maestro actual
          asistencia: p.asistencia,
          comportamiento: p.comportamiento,
          versiculo: p.versiculo,
          observacion: p.observacion || null,
          fecha_registro: new Date().toISOString(),
        }
      }

      // Si existe, comparamos si los valores cambiaron
      const cambioAsistencia = existente.asistencia !== p.asistencia
      const cambioComportamiento = existente.comportamiento !== p.comportamiento
      const cambioVersiculo = existente.versiculo !== p.versiculo
      const cambioObservacion = (existente.observacion || '') !== (p.observacion || '')

      // Si algo cambió, actualizamos el maestro_registro_id al maestro actual
      if (cambioAsistencia || cambioComportamiento || cambioVersiculo || cambioObservacion) {
        return {
          nino_id: p.nino_id,
          semana_id: semanaId,
          maestro_registro_id: maestro.id, // 🆕 Solo cambia si se modificó
          asistencia: p.asistencia,
          comportamiento: p.comportamiento,
          versiculo: p.versiculo,
          observacion: p.observacion || null,
          fecha_registro: new Date().toISOString(),
        }
      }

      // Si no cambió nada, no lo tocamos (retornamos null para filtrar)
      return null
    })
    .filter((d): d is any => d !== null)

  // Si no hay nada que guardar, salimos
  if (datosParaGuardar.length === 0) {
    return { exito: true, mensaje: 'No hubo cambios para guardar' }
  }

  // Upsert: si ya existe, lo actualiza; si no, lo inserta
  const { error } = await supabase
    .from('puntos_ninos')
    .upsert(datosParaGuardar, { onConflict: 'nino_id,semana_id' })

  if (error) {
    return { exito: false, mensaje: 'Error: ' + error.message }
  }

  revalidatePath('/dashboard/puntos')
  revalidatePath('/puntos')
  return { exito: true, mensaje: `Se guardaron ${datosParaGuardar.length} cambios correctamente` }
}