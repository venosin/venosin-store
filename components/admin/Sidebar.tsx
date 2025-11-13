/**
 * ============================================
 * ADMIN SIDEBAR COMPONENT
 * ============================================
 * Navegación lateral del panel de administración.
 */

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const menuItems = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: '📊',
  },
  {
    name: 'Productos',
    href: '/admin/products',
    icon: '📦',
  },
  {
    name: 'Categorías',
    href: '/admin/categories',
    icon: '🏷️',
  },
  {
    name: 'Órdenes',
    href: '/admin/orders',
    icon: '🛒',
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">Vanosin Store</h1>
        <p className="text-sm text-gray-400 mt-1">Panel de Admin</p>
      </div>

      {/* Menú */}
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-300 hover:bg-gray-800'
                    }
                  `}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer del sidebar */}
      <div className="absolute bottom-0 w-64 p-4 border-t border-gray-700">
        <Link
          href="/"
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <span>←</span>
          <span>Volver a la tienda</span>
        </Link>
      </div>
    </aside>
  )
}