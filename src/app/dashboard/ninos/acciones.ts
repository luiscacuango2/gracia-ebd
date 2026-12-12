'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function agregarNino(data: {
    nombres: string;
    apellidos: string;
    codigo_secreto: string;
    fecha_nacimiento?: string; // 🆕
}) {
    const supabase = await createClient()
    const { error } = await supabase.from('ninos').insert({
        nombres: data.nombres,
        apellidos: data.apellidos,
        codigo_secreto: data.codigo_secreto.toUpperCase(),
        fecha_nacimiento: data.fecha_nacimiento || null, // 🆕
    })
    if (error) return { exito: false, mensaje: error.message }
    revalidatePath('/dashboard/ninos')
    return { exito: true, mensaje: 'Niño agregado' }
}

export async function editarNino(id: string, data: {
    nombres: string;
    apellidos: string;
    codigo_secreto: string;
    fecha_nacimiento?: string;
    activo?: boolean;
}) {
    const supabase = await createClient()
    const { error } = await supabase
        .from('ninos')
        .update({
            nombres: data.nombres,
            apellidos: data.apellidos,
            codigo_secreto: data.codigo_secreto.toUpperCase(),
            fecha_nacimiento: data.fecha_nacimiento || null,
            activo: data.activo ?? true,
        })
        .eq('id', id)

    if (error) return { exito: false, mensaje: error.message }
    revalidatePath('/dashboard/ninos')
    return { exito: true, mensaje: 'Niño actualizado correctamente' }
}

export async function toggleActivoNino(id: string, activo: boolean) {
    const supabase = await createClient()
    const { error } = await supabase
        .from('ninos')
        .update({ activo })
        .eq('id', id)

    if (error) return { exito: false, mensaje: error.message }
    revalidatePath('/dashboard/ninos')
    return { exito: true, mensaje: 'Estado actualizado' }
}