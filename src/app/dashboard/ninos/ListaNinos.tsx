'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation' // 🆕 Importamos router
import { agregarNino, toggleActivoNino, editarNino } from './acciones'

export default function ListaNinos({ ninosIniciales }: { ninosIniciales: any[] }) {
  const router = useRouter() // 🆕

  // --- Formulario de agregar ---
  const [mostrarModalAgregar, setMostrarModalAgregar] = useState(false)
  const [nuevo, setNuevo] = useState({ 
    nombres: '', 
    apellidos: '', 
    codigo_secreto: '',
    fecha_nacimiento: '' 
  })
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false) // 🆕 Para bloquear botones mientras guarda

  async function handleAgregar(e: React.FormEvent) {
    e.preventDefault()
    setCargando(true)
    setMensaje('Guardando...')
    
    const res = await agregarNino(nuevo)
    
    if (res.exito) {
      // 🆕 Refresco limpio sin recargar la página
      setNuevo({ nombres: '', apellidos: '', codigo_secreto: '', fecha_nacimiento: '' })
      setMostrarModalAgregar(false)
      setMensaje('')
      router.refresh()
    } else {
      setMensaje('❌ ' + res.mensaje)
    }
    setCargando(false)
  }

  // --- Modal de edición ---
  const [ninoEditando, setNinoEditando] = useState<any | null>(null)
  const [editForm, setEditForm] = useState({
    nombres: '',
    apellidos: '',
    codigo_secreto: '',
    fecha_nacimiento: '',
    activo: true,
  })

  const abrirEdicion = (nino: any) => {
    setNinoEditando(nino)
    setEditForm({
      nombres: nino.nombres || '',
      apellidos: nino.apellidos || '',
      codigo_secreto: nino.codigo_secreto || '',
      fecha_nacimiento: nino.fecha_nacimiento || '',
      activo: nino.activo ?? true,
    })
    setMensaje('')
  }

  const cerrarEdicion = () => {
    setNinoEditando(null)
    setEditForm({
      nombres: '',
      apellidos: '',
      codigo_secreto: '',
      fecha_nacimiento: '',
      activo: true,
    })
  }

  async function handleGuardarEdicion(e: React.FormEvent) {
    e.preventDefault()
    if (!ninoEditando) return
    setCargando(true)
    setMensaje('Guardando...')
    
    const res = await editarNino(ninoEditando.id, editForm)
    
    if (res.exito) {
      cerrarEdicion()
      setMensaje('')
      router.refresh() // 🆕 Refresco limpio
    } else {
      setMensaje('❌ ' + res.mensaje)
    }
    setCargando(false)
  }

  async function handleToggleActivo(nino: any) {
    setCargando(true)
    const res = await toggleActivoNino(nino.id, !nino.activo)
    if (res.exito) {
      router.refresh() // 🆕 Refresco limpio
    }
    setCargando(false)
  }

  // Separar en activos e inactivos
  const activos = ninosIniciales.filter(n => n.activo)
  const inactivos = ninosIniciales.filter(n => !n.activo)

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">👶 Gestión de Niños</h1>

      {/* Lista de activos */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
          <h2 className="text-lg font-semibold text-green-700 dark:text-green-400">
            ✅ Niños activos ({activos.length})
          </h2>
          <button
            onClick={() => setMostrarModalAgregar(true)}
            className="bg-red-600 text-white px-4 py-1.5 rounded hover:bg-red-700 font-medium text-sm transition"
          >
            ➕ Agregar niño
          </button>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm">
              <tr>
                <th className="p-3">Nombre</th>
                <th className="p-3">Código</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {activos.map(n => (
                <tr key={n.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                  <td className="p-3 dark:text-gray-200">{n.nombres} {n.apellidos}</td>
                  <td className="p-3 font-mono text-sm dark:text-gray-400">{n.codigo_secreto}</td>
                  <td className="p-3 text-center flex gap-2 justify-center">
                    <button 
                      onClick={() => abrirEdicion(n)} 
                      disabled={cargando}
                      className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 font-medium transition disabled:opacity-50"
                    >
                      ✏️ Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lista de inactivos */}
      {inactivos.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-2 text-gray-500 dark:text-gray-400">⏸ Niños inactivos ({inactivos.length})</h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden opacity-75">
            <table className="w-full text-left">
              <thead className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm">
                <tr>
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Código</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {inactivos.map(n => (
                  <tr key={n.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                    <td className="p-3 dark:text-gray-400">{n.nombres} {n.apellidos}</td>
                    <td className="p-3 font-mono text-sm dark:text-gray-500">{n.codigo_secreto}</td>
                    <td className="p-3 text-center flex gap-2 justify-center">
                      <button 
                        onClick={() => abrirEdicion(n)} 
                        disabled={cargando}
                        className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 font-medium transition disabled:opacity-50"
                      >
                        ✏️ Editar
                      </button>
                      <button 
                        onClick={() => handleToggleActivo(n)} 
                        disabled={cargando}
                        className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200 font-medium transition disabled:opacity-50"
                      >
                        ▶️ Activar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 🆕 Modal para agregar niño */}
      {mostrarModalAgregar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setMostrarModalAgregar(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Agregar nuevo niño</h3>
            <form onSubmit={handleAgregar} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Nombres</label>
                <input
                  placeholder="Nombres" required
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={nuevo.nombres} onChange={e => setNuevo({...nuevo, nombres: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Apellidos</label>
                <input
                  placeholder="Apellidos" required
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={nuevo.apellidos} onChange={e => setNuevo({...nuevo, apellidos: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Código Secreto</label>
                <input
                  placeholder="Código Secreto" required
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                  value={nuevo.codigo_secreto} onChange={e => setNuevo({...nuevo, codigo_secreto: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Fecha de nacimiento</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={nuevo.fecha_nacimiento} onChange={e => setNuevo({...nuevo, fecha_nacimiento: e.target.value})}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  type="submit" 
                  disabled={cargando}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-medium transition disabled:opacity-50"
                >
                  {cargando ? 'Guardando...' : '➕ Agregar'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setMostrarModalAgregar(false)} 
                  disabled={cargando}
                  className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400 font-medium transition disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de edición */}
      {ninoEditando && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={cerrarEdicion}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Editar niño</h3>
            <form onSubmit={handleGuardarEdicion} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Nombres</label>
                <input
                  placeholder="Nombres" required
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={editForm.nombres} onChange={e => setEditForm({...editForm, nombres: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Apellidos</label>
                <input
                  placeholder="Apellidos" required
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={editForm.apellidos} onChange={e => setEditForm({...editForm, apellidos: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Código Secreto</label>
                <input
                  placeholder="Código Secreto" required
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                  value={editForm.codigo_secreto} onChange={e => setEditForm({...editForm, codigo_secreto: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Fecha de nacimiento</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={editForm.fecha_nacimiento} onChange={e => setEditForm({...editForm, fecha_nacimiento: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estado</label>
                <select
                  className="w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={editForm.activo ? 'true' : 'false'}
                  onChange={e => setEditForm({...editForm, activo: e.target.value === 'true'})}
                >
                  <option value="true">✅ Activo</option>
                  <option value="false">⏸ Inactivo</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  type="submit" 
                  disabled={cargando}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-medium transition disabled:opacity-50"
                >
                  {cargando ? 'Guardando...' : '💾 Guardar'}
                </button>
                <button 
                  type="button" 
                  onClick={cerrarEdicion} 
                  disabled={cargando}
                  className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400 font-medium transition disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}