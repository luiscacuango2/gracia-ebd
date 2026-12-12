'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import ThemeToggle from '@/components/ThemeToggle'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [colapsado, setColapsado] = useState(false)
  const [esMovil, setEsMovil] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [maestro, setMaestro] = useState<{
    nombres: string
    apellidos: string
    correo: string
    rol: string
  } | null>(null)

  // Detectar móvil
  useEffect(() => {
    const checkSize = () => {
      const movil = window.innerWidth < 1024
      setEsMovil(movil)
      if (movil) setColapsado(true)
      else setColapsado(false)
    }
    checkSize()
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  // Cargar datos del usuario
  useEffect(() => {
    const cargar = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      const { data } = await supabase
        .from('maestros')
        .select('nombres, apellidos, correo, rol')
        .eq('correo', user.email)
        .single()
      if (data) setMaestro(data)
      setCargando(false)
    }
    cargar()
  }, [router])

  const esAdmin = maestro?.rol === 'admin'

  // 🆕 Punto 22 y 23: Cambio de nombres y orden
  const links = [
    { href: '/dashboard', label: 'Inicio', icon: '🏠', exact: true },
    { href: '/dashboard/semanas', label: 'Clase', icon: '📅' }, // 🆕 Antes "Semanas"
    { href: '/dashboard/puntos', label: 'Estrellas', icon: '⭐' }, // 🆕 Antes "Puntos Niños"
    { href: '/dashboard/cartelera', label: 'Cartelera General', icon: '🏆' },
    // 🆕 Punto 24: Se quitó 'Reportes' de aquí
  ]

  // 🆕 Punto 24: Reportes se mueve al final del menú de administración
  const adminLinks = [
    { href: '/dashboard/ninos', label: 'Niños', icon: '👶' },
    { href: '/dashboard/premios', label: 'Premios', icon: '🎁' },
    { href: '/dashboard/maestros', label: 'Maestros', icon: '🧑‍' },
    { href: '/dashboard/grupos', label: 'Grupos de maestros', icon: '👥' },
    { href: '/dashboard/restricciones', label: 'Restricciones y ausencias', icon: '🚫' },
    { href: '/dashboard/rotacion-automatica', label: 'Rotación automática', icon: '🎲' },
    { href: '/dashboard/rotaciones', label: 'Historial de cambios', icon: '🔄' },
    { href: '/dashboard/reportes', label: 'Reportes', icon: '📊' }, // 🆕 Movido aquí
  ]

  const esActivo = (href: string, exact = false) => {
    if (exact) return pathname === href
    return pathname.startsWith(href)
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  // Ancho del menú: colapsado = 5rem (80px), expandido = 16rem (256px)
  const anchoMenu = colapsado ? (esMovil ? '3rem' : '5rem') : '16rem'
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Overlay para móvil cuando el menú está expandido */}
      {esMovil && !colapsado && (
        <div
          className="fixed inset-0 bg-black/40 z-30"
          onClick={() => setColapsado(true)}
        />
      )}

      {/* Menú lateral */}
      <aside
        style={{
          width: anchoMenu,
          left: 0,
          top: 0,
        }}
        className={`bg-white dark:bg-gray-800 shadow-lg flex flex-col transition-all duration-300 ease-in-out z-40 ${esMovil ? 'fixed h-full' : 'fixed h-full'
          }`}
      >
        {/* Header del menú */}
        <div className={`${colapsado && esMovil ? 'p-2' : 'p-3'} border-b flex items-center justify-between gap-2 ${colapsado && esMovil ? 'min-h-14' : 'min-h-18.25'} bg-white dark:bg-gray-800`}>
          {!colapsado ? (
            <div className="flex-1 min-w-0">
              <Image
                src="/logo.png"
                alt="Gracia Iglesia Cristiana"
                width={160}
                height={60}
                className="object-contain"
                style={{ width: '100%', height: 'auto' }}
                priority
              />
            </div>
          ) : (
            <div className={`${esMovil ? 'text-xl' : 'text-2xl'} font-bold flex-1 text-center`} style={{ color: '#E31E24' }}>
              G
            </div>
          )}
          <ThemeToggle />
        </div>

        {/* Botón hamburguesa */}

        <button
          onClick={() => setColapsado(!colapsado)}
          className={`absolute -right-3 ${colapsado && esMovil ? 'top-14' : 'top-20'} bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center shadow-md hover:bg-gray-50 z-50`}        >
          <span className="text-xs text-gray-600">
            {colapsado ? '▶' : '◀'}
          </span>
        </button>

        {/* Navegación */}
        <nav className={`${colapsado ? 'p-2' : 'p-3'} space-y-1 flex-1 overflow-y-auto`}>
          {/* Sección: General */}
          {!colapsado && (
            <div className="pt-2 pb-1 px-3">
              <p className="text-xs uppercase text-gray-400 font-medium">
                General
              </p>
            </div>
          )}
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => esMovil && setColapsado(true)}
              className={`flex items-center rounded-lg transition ${colapsado
                ? 'justify-center py-3 px-0'
                : 'gap-3 px-3 py-3'
                } ${esActivo(link.href, link.exact)
                  ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              title={colapsado ? link.label : undefined}
            >
              <span className={`${colapsado ? 'text-2xl' : 'text-xl'} shrink-0`}>{link.icon}</span>
              {!colapsado && (
                <span className="text-sm truncate">{link.label}</span>
              )}
            </Link>
          ))}

          {esAdmin && (
            <>
              <div className={`${colapsado ? 'mt-2 pt-2' : 'pt-5 mt-4'} border-t`}>
                {!colapsado ? (
                  <div className="pt-1 pb-2 px-3">
                    <p className="text-xs uppercase text-gray-400 font-medium">
                      Administración
                    </p>
                  </div>
                ) : (
                  <div className="pb-2" />
                )}
              </div>

              {adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => esMovil && setColapsado(true)}
                  className={`flex items-center rounded-lg transition ${colapsado
                    ? 'justify-center py-3 px-0'
                    : 'gap-3 px-3 py-3'
                    } ${esActivo(link.href)
                      ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 font-medium'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  title={colapsado ? link.label : undefined}
                >
                  <span className={`${colapsado ? 'text-2xl' : 'text-xl'} shrink-0`}>{link.icon}</span>
                  {!colapsado && (
                    <span className="text-sm truncate">{link.label}</span>
                  )}
                </Link>
              ))}
            </>
          )}

        </nav>

        {/* Footer del menú */}

        <div className={`${colapsado ? 'p-2' : 'p-3'} border-t bg-white dark:bg-gray-800 dark:border-gray-700`}>
          {!colapsado ? (
            <>
              <Link
                href="/dashboard/perfil"
                className="block text-xs text-gray-500 dark:text-gray-300 truncate font-medium hover:text-red-600"
              >
                {maestro ? `${maestro.nombres} ${maestro.apellidos}` : 'Usuario'}
              </Link>
              <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                {maestro?.correo}
              </p>
              {esAdmin && (
                <span className="inline-block mt-1 text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">
                  Admin
                </span>
              )}
              <button
                onClick={handleLogout}
                className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline block"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center text-2xl hover:bg-gray-100 rounded-lg py-2"
              title="Cerrar sesión"
            >
              🚪
            </button>
          )}
        </div>

      </aside>

      {/* Contenido principal - se desplaza según el menú */}
      <main
        style={{ marginLeft: anchoMenu }}
        className="min-h-screen transition-all duration-300 ease-in-out"
      >
        <div className="p-4 md:p-8">{children}</div>
      </main>
    </div>
  )
}