/**
 * ============================================
 * PRODUCTS TABLE COMPONENT
 * ============================================
 * Tabla interactiva para mostrar y gestionar productos.
 * 
 * CARACTERÍSTICAS:
 * - Búsqueda en tiempo real
 * - Filtrado por categoría
 * - Ordenamiento
 * - Acciones (editar, eliminar)
 */

'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { deleteProduct } from '@/lib/actions/products'
import type { Product } from '@/lib/types/database.types'

interface ProductsTableProps {
  products: Product[]
}

export function ProductsTable({ products }: ProductsTableProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [deleting, setDeleting] = useState<string | null>(null)

  /**
   * Filtra productos según búsqueda y categoría
   */
  const filteredProducts = products.filter(product => {
    // Filtro de búsqueda
    const matchesSearch = 
      product.translations.es.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.translations.en.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.toLowerCase())

    // Filtro de categoría
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  /**
   * Maneja la eliminación de un producto
   */
  const handleDelete = async (productId: string, productName: string) => {
    if (!confirm(`¿Estás seguro de eliminar "${productName}"? Esta acción no se puede deshacer.`)) {
      return
    }

    setDeleting(productId)

    try {
      const result = await deleteProduct(productId)
      
      if (result.success) {
        alert('Producto eliminado exitosamente')
        router.refresh()
      } else {
        alert(`Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Error al eliminar el producto')
    } finally {
      setDeleting(null)
    }
  }

  /**
   * Formatea el precio
   */
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price)
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Barra de búsqueda y filtros */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar por nombre o marca..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filtro de categoría */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todas las categorías</option>
            <option value="men">Hombre</option>
            <option value="women">Mujer</option>
            <option value="accessories">Accesorios</option>
          </select>
        </div>

        {/* Contador de resultados */}
        <p className="text-sm text-gray-600 mt-2">
          Mostrando {filteredProducts.length} de {products.length} productos
        </p>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Producto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Categoría
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Precio
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredProducts.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                {/* Producto (imagen + nombre) */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-12 w-12 flex-shrink-0 relative rounded-md overflow-hidden">
                      {product.images[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.translations.es.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                          📷
                        </div>
                      )}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {product.translations.es.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {product.brand}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Categoría */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {product.category === 'men' && 'Hombre'}
                    {product.category === 'women' && 'Mujer'}
                    {product.category === 'accessories' && 'Accesorios'}
                  </span>
                </td>

                {/* Precio */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="font-medium">{formatPrice(product.price)}</div>
                  {product.is_luxury && (
                    <span className="text-xs text-purple-600">✨ Lujo</span>
                  )}
                </td>

                {/* Stock */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-sm ${product.stock === 0 ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                    {product.stock} unidades
                  </div>
                  {product.stock < 10 && product.stock > 0 && (
                    <span className="text-xs text-orange-600">⚠️ Stock bajo</span>
                  )}
                </td>

                {/* Estado */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col gap-1">
                    {product.featured && (
                      <span className="text-xs text-yellow-600">⭐ Destacado</span>
                    )}
                    {product.stock === 0 && (
                      <span className="text-xs text-red-600">❌ Agotado</span>
                    )}
                  </div>
                </td>

                {/* Acciones */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end gap-2">
                    {/* Botón editar */}
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-blue-600 hover:text-blue-900"
                      title="Editar"
                    >
                      ✏️
                    </Link>

                    {/* Botón eliminar */}
                    <button
                      onClick={() => handleDelete(product.id, product.translations.es.name)}
                      disabled={deleting === product.id}
                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                      title="Eliminar"
                    >
                      {deleting === product.id ? '⏳' : '🗑️'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mensaje si no hay resultados */}
      {filteredProducts.length === 0 && (
        <div className="p-12 text-center">
          <div className="text-4xl mb-2">🔍</div>
          <p className="text-gray-600">
            No se encontraron productos con los filtros seleccionados
          </p>
        </div>
      )}
    </div>
  )
}