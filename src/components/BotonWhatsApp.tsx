'use client'

import { useState } from 'react'
import { obtenerSaludoEcuador } from '@/lib/saludos'

type Semana = {
  fecha: string
  tema: string
  pasaje_biblico: string | null
  versiculo_memorizar: string | null
  manualidad: string | null
  actividad_ninos: string | null
}

type Maestro = {
  nombres: string
  apellidos: string
}

type Asignacion = {
  principal: Maestro | null
  ayudante: Maestro | null
  ninos: Maestro | null
}

export default function BotonWhatsApp({
  semana,
  esAdmin,
  asignacion,
}: {
  semana: Semana
  esAdmin: boolean
  asignacion: Asignacion
}) {
  // 🆕 Estado para controlar la vista previa por cada mensaje
  const [previewActivo, setPreviewActivo] = useState<string | null>(null)

  const { saludo, despedida } = obtenerSaludoEcuador()

  const mensajeNinos = () => {
    const lineas: string[] = []
    lineas.push(
      `${saludo}, amados papitos, les envío el versículo para este domingo`
    )
    lineas.push('')
    if (semana.versiculo_memorizar) {
      lineas.push('*Versículo para memorizar:*')
      lineas.push(semana.versiculo_memorizar)
      lineas.push('')
    }
    lineas.push(`Dios les bendice, ${despedida}`)
    return lineas.join('\n').trim()
  }

  const mensajeMaestros = () => {
    const lineas: string[] = []
    lineas.push(
      'Hola a todos, les paso la elaboración de la clase de esta semana:'
    )
    lineas.push('')
    lineas.push('*Tema:*')
    lineas.push(semana.tema)
    lineas.push('')
    if (semana.pasaje_biblico) {
      lineas.push('*Versículos de estudio:*')
      lineas.push(semana.pasaje_biblico)
      lineas.push('')
    }
    if (semana.versiculo_memorizar) {
      lineas.push('*Versículo para memorizar:*')
      lineas.push(semana.versiculo_memorizar)
      lineas.push('')
    }
    if (semana.manualidad) {
      lineas.push('*Manualidad niños grandes:*')
      lineas.push(semana.manualidad)
      lineas.push('')
    }
    if (semana.actividad_ninos) {
      lineas.push('*Actividad para niños pequeños:*')
      lineas.push(semana.actividad_ninos)
    }
    return lineas.join('\n').trim()
  }

  const mensajeConfirmacion = () => {
    const lineas: string[] = []
    lineas.push(`${saludo}, amados maestros, Papá les bendice.`)
    lineas.push('')
    lineas.push('Esta semana nos ayudan los siguientes maestros:')
    lineas.push('')
    if (asignacion.principal && asignacion.ayudante) {
      lineas.push(
        `*Maestro principal:* ${asignacion.principal.nombres} y su ayudante: ${asignacion.ayudante.nombres}`
      )
    } else if (asignacion.principal) {
      lineas.push(`*Maestro principal:* ${asignacion.principal.nombres}`)
    } else {
      lineas.push('*Maestro principal:* Sin asignar')
    }
    lineas.push('')
    lineas.push('*Tema:*')
    lineas.push(semana.tema)
    lineas.push('')
    if (semana.pasaje_biblico) {
      lineas.push('*Versículos de estudio:*')
      lineas.push(semana.pasaje_biblico)
      lineas.push('')
    }
    if (asignacion.ninos) {
      lineas.push('*Maestro de niños pequeños:*')
      lineas.push(asignacion.ninos.nombres)
    } else {
      lineas.push('*Maestro de niños pequeños:* Sin asignar')
    }
    lineas.push('')
    if (semana.actividad_ninos) {
      lineas.push('*Actividad para niños pequeños:*')
      lineas.push(semana.actividad_ninos)
      lineas.push('')
    }
    lineas.push('Por favor confirmen su asistencia.')
    return lineas.join('\n').trim()
  }

  const mensajes = {
    ninos: {
      titulo: '👶 Versículo para memorizar (WhatsApp de Niños)',
      texto: mensajeNinos(),
      color: '#3B82F6',
    },
    maestros: {
      titulo: '🧑‍🏫 Elaboración de la clase (WhatsApp de Maestros)',
      texto: mensajeMaestros(),
      color: '#25D366',
    },
    confirmacion: {
      titulo: '📢 Petición de Confirmación (WhatsApp de Maestros)',
      texto: mensajeConfirmacion(),
      color: '#E31E24',
    },
  }

  const compartir = (texto: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`
    window.open(url, '_blank')
  }

  const tiposDisponibles = esAdmin
    ? (['ninos', 'maestros', 'confirmacion'] as const)
    : (['ninos', 'maestros'] as const)

  return (
    <div>
      <div className="space-y-3">
        {tiposDisponibles.map((tipo) => {
          const m = mensajes[tipo]
          const estaAbierto = previewActivo === tipo

          return (
            <div key={tipo} className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
              {/* Fila con título y botones */}
              <div className="flex items-center gap-2 flex-wrap p-2">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300 flex-1 min-w-0">
                  {m.titulo}
                </span>
                <div className="flex gap-1 shrink-0">
                  {/* 🆕 Botón para alternar vista previa (👁 / ✕) */}
                  <button
                    onClick={() => setPreviewActivo(estaAbierto ? null : tipo)}
                    className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-medium hover:bg-white dark:hover:bg-gray-600 bg-white dark:bg-gray-800 transition-colors"
                    title={estaAbierto ? 'Ocultar vista previa' : 'Ver vista previa'}
                  >
                    {estaAbierto ? '✕ Cerrar' : '👁 Ver'}
                  </button>
                  <button
                    onClick={() => compartir(m.texto)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90"
                    style={{ backgroundColor: m.color }}
                  >
                    📱 Enviar
                  </button>
                </div>
              </div>

              {/* 🆕 Vista previa justo debajo de cada opción */}
              {estaAbierto && (
                <div className="px-3 pb-3 pt-1 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-1 font-medium uppercase">
                    Vista previa:
                  </p>
                  <pre className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap font-sans max-h-48 overflow-y-auto">
                    {m.texto}
                  </pre>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}