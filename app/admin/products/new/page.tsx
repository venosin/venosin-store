/**
 * ============================================
 * CREATE PRODUCT PAGE
 * ============================================
 * Página para crear nuevos productos en el admin panel.
 */

import { ProductForm } from '@/components/admin/ProductForm'

export const metadata = {
  title: 'Crear Producto | Admin',
  description: 'Agregar un nuevo producto al catálogo',
}

export default function NewProductPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Crear Nuevo Producto</h1>
        <p className="text-gray-600 mt-2">
          Completa todos los campos para agregar un producto al catálogo
        </p>
      </div>

      <ProductForm />
    </div>
  )
}