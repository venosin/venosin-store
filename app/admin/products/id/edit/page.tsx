/**
 * ============================================
 * EDIT PRODUCT PAGE
 * ============================================
 * Página para editar un producto existente.
 */

import { notFound } from 'next/navigation'
import { getProductById } from '@/lib/actions/products'
import { ProductForm } from '@/components/admin/ProductForm'

export const metadata = {
  title: 'Editar Producto | Admin',
  description: 'Editar información del producto',
}

interface EditProductPageProps {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  
  // Obtener producto
  const result = await getProductById(id)
  
  if (!result.success) {
    notFound()
  }

  const product = result.data

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Editar Producto</h1>
        <p className="text-gray-600 mt-2">
          {product.translations.es.name}
        </p>
      </div>

      <ProductForm product={product} />
    </div>
  )
}