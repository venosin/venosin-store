/**
 * ============================================
 * ADMIN DASHBOARD
 * ============================================
 * Página principal del panel de administración.
 */

import Link from 'next/link'
import { getProducts } from '@/lib/actions/products'

export const metadata = {
  title: 'Dashboard | Admin',
  description: 'Panel de administración',
}

export default async function AdminDashboard() {
  const result = await getProducts()
  const products = result.success ? result.data : []

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Dashboard
      </h1>

      {/* Cards de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Productos</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {products.length}
              </p>
            </div>
            <div className="text-4xl">📦</div>
          </div>
          <Link 
            href="/admin/products" 
            className="text-blue-600 text-sm mt-4 inline-block hover:underline"
          >
            Ver todos →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Stock Total</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {products.reduce((sum, p) => sum + p.stock, 0)}
              </p>
            </div>
            <div className="text-4xl">📊</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Productos de Lujo</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {products.filter(p => p.is_luxury).length}
              </p>
            </div>
            <div className="text-4xl">✨</div>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/admin/products/new"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
          >
            <div className="text-3xl mb-2">➕</div>
            <p className="font-medium">Crear Nuevo Producto</p>
          </Link>

          <Link
            href="/admin/products"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
          >
            <div className="text-3xl mb-2">📋</div>
            <p className="font-medium">Ver Todos los Productos</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
//

// 

// ## ✅ ¡CRUD Completo!

// Ya tienes TODO el sistema de administración funcionando:

// - [x] ✅ Dashboard con estadísticas
// - [x] ✅ Lista de productos con búsqueda y filtros
// - [x] ✅ Crear productos con imágenes
// - [x] ✅ Editar productos
// - [x] ✅ Eliminar productos
// - [x] ✅ Layout profesional con sidebar

// ---

// ## 🎯 Cómo Probar Todo

// Ahora te explico **paso a paso** cómo acceder y probar tu panel de admin:

// ### **Opción 1: Acceso Directo (Desarrollo)**

// Por ahora, para probar rápido:

// 1. **Abre tu navegador en:**
// ```
//    http://localhost:3000/admin
// ```

// 2. **Deberías ver el Dashboard**

// 3. **Navega a crear producto:**
// ```
//    http://localhost:3000/admin/products/new