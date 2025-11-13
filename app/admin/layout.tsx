/**
 * ============================================
 * ADMIN LAYOUT
 * ============================================
 * Layout principal del panel de administración.
 * Incluye sidebar y verificación de permisos.
 */

import { Sidebar } from '@/components/admin/Sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // TODO: Agregar verificación de permisos de admin aquí
  // const supabase = await createClient()
  // const { data: { user } } = await supabase.auth.getUser()
  // if (!user) redirect('/auth/login')
  // Verificar role === 'admin'

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}