/**
 * ============================================
 * PRODUCT FORM COMPONENT
 * ============================================
 * Formulario completo para crear y editar productos.
 * 
 * CARACTERÍSTICAS:
 * - Soporte multiidioma (ES/EN)
 * - Validación en tiempo real
 * - Gestión de imágenes integrada
 * - Manejo de tallas y colores
 * - Estados de carga y errores
 * 
 * USO:
 * - Crear producto: sin prop `product`
 * - Editar producto: con prop `product` existente
 */

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ImageUploader } from '@/components/admin/ImageUploader'
import { createProduct, updateProduct } from '@/lib/actions/products'
import type { Product } from '@/lib/types/database.types'

interface ProductFormProps {
  product?: Product // Si existe, estamos editando
}

// Tallas predefinidas comunes
const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

// Colores predefinidos comunes
const AVAILABLE_COLORS = [
  { name: 'Negro', value: 'black' },
  { name: 'Blanco', value: 'white' },
  { name: 'Gris', value: 'gray' },
  { name: 'Azul', value: 'blue' },
  { name: 'Rojo', value: 'red' },
  { name: 'Verde', value: 'green' },
  { name: 'Amarillo', value: 'yellow' },
  { name: 'Rosa', value: 'pink' },
  { name: 'Morado', value: 'purple' },
  { name: 'Café', value: 'brown' },
  { name: 'Beige', value: 'beige' },
]

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  
  // Estado del formulario
  const [formData, setFormData] = useState({
    // Información básica
    price: product?.price ?? 0,
    brand: product?.brand ?? '',
    category: product?.category ?? 'men',
    stock: product?.stock ?? 0,
    is_luxury: product?.is_luxury ?? false,
    featured: product?.featured ?? false,
    
    // Traducciones
    name_es: product?.translations.es.name ?? '',
    description_es: product?.translations.es.description ?? '',
    name_en: product?.translations.en.name ?? '',
    description_en: product?.translations.en.description ?? '',
    
    // Tallas y colores
    sizes: product?.sizes ?? [],
    colors: product?.colors ?? [],
    
    // Imágenes
    images: product?.images ?? [],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  /**
   * Valida el formulario antes de enviar
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Validar nombres
    if (!formData.name_es.trim()) {
      newErrors.name_es = 'El nombre en español es requerido'
    }
    if (!formData.name_en.trim()) {
      newErrors.name_en = 'El nombre en inglés es requerido'
    }

    // Validar precio
    if (formData.price <= 0) {
      newErrors.price = 'El precio debe ser mayor a 0'
    }

    // Validar stock
    if (formData.stock < 0) {
      newErrors.stock = 'El stock no puede ser negativo'
    }

    // Validar marca
    if (!formData.brand.trim()) {
      newErrors.brand = 'La marca es requerida'
    }

    // Validar al menos una imagen
    if (formData.images.length === 0) {
      newErrors.images = 'Debes subir al menos una imagen'
    }

    // Validar al menos una talla
    if (formData.sizes.length === 0) {
      newErrors.sizes = 'Selecciona al menos una talla'
    }

    // Validar al menos un color
    if (formData.colors.length === 0) {
      newErrors.colors = 'Selecciona al menos un color'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * Maneja el envío del formulario
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validar
    if (!validateForm()) {
      alert('Por favor corrige los errores en el formulario')
      return
    }

    startTransition(async () => {
      try {
        // Preparar datos para enviar
        const productData = {
          price: formData.price,
          brand: formData.brand,
          category: formData.category,
          sizes: formData.sizes,
          colors: formData.colors,
          stock: formData.stock,
          images: formData.images,
          is_luxury: formData.is_luxury,
          featured: formData.featured,
          translations: {
            es: {
              name: formData.name_es,
              description: formData.description_es,
            },
            en: {
              name: formData.name_en,
              description: formData.description_en,
            },
          },
        }

        // Crear o actualizar
        const result = product
          ? await updateProduct(product.id, productData)
          : await createProduct(productData)

        if (result.success) {
          alert(product ? '¡Producto actualizado!' : '¡Producto creado!')
          router.push('/admin/products')
          router.refresh()
        } else {
          alert(`Error: ${result.error}`)
        }
      } catch (error) {
        console.error('Form error:', error)
        alert('Error inesperado al guardar el producto')
      }
    })
  }

  /**
   * Maneja cambios en tallas (checkboxes)
   */
  const handleSizeToggle = (size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }))
  }

  /**
   * Maneja cambios en colores (checkboxes)
   */
  const handleColorToggle = (color: string) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.includes(color)
        ? prev.colors.filter(c => c !== color)
        : [...prev.colors, color]
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {/* ========== INFORMACIÓN BÁSICA ========== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-black text-xl font-semibold mb-4">Información Básica</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Marca */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Marca *
            </label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              className={`
                text-black w-full px-3 py-2 border rounded-md
                ${errors.brand ? 'border-red-500' : 'border-gray-300'}
              `}
              placeholder="Nike, Adidas, Gucci..."
              required
            />
            {errors.brand && (
              <p className="text-red-500 text-sm mt-1">{errors.brand}</p>
            )}
          </div>

          {/* Categoría */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoría *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="text-black w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            >
              <option value="men">Hombre</option>
              <option value="women">Mujer</option>
              <option value="accessories">Accesorios</option>
            </select>
          </div>

          {/* Precio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio (USD) *
            </label>
            <input
            
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              className={`
                text-black w-full px-3 py-2 border rounded-md
                ${errors.price ? 'border-red-500' : 'border-gray-300'}
              `}
              placeholder="299.99"
              required
            />
            {errors.price && (
              <p className="text-red-500 text-sm mt-1">{errors.price}</p>
            )}
          </div>

          {/* Stock */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock (unidades) *
            </label>
            <input
              type="number"
              min="0"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
              className={`
                text-black w-full px-3 py-2 border rounded-md
                ${errors.stock ? 'border-red-500' : 'border-gray-300'}
              `}
              placeholder="50"
              required
            />
            {errors.stock && (
              <p className="text-red-500 text-sm mt-1">{errors.stock}</p>
            )}
          </div>
        </div>

        {/* Checkboxes */}
        <div className="mt-4 space-y-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.is_luxury}
              onChange={(e) => setFormData({ ...formData, is_luxury: e.target.checked })}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">Producto de lujo</span>
          </label>

          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">Producto destacado (aparece en home)</span>
          </label>
        </div>
      </section>

      {/* ========== TRADUCCIONES ========== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-black text-xl font-semibold mb-4">Información del Producto (Multiidioma)</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Español */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">🇪🇸 Español</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del producto *
              </label>
              <input
                type="text"
                value={formData.name_es}
                onChange={(e) => setFormData({ ...formData, name_es: e.target.value })}
                className={`
                  text-black w-full px-3 py-2 border rounded-md
                  ${errors.name_es ? 'border-red-500' : 'border-gray-300'}
                `}
                placeholder="Sudadera con capucha Premium"
                required
              />
              {errors.name_es && (
                <p className="text-red-500 text-sm mt-1">{errors.name_es}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                value={formData.description_es}
                onChange={(e) => setFormData({ ...formData, description_es: e.target.value })}
                rows={4}
                className="text-black w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Describe el producto, materiales, características especiales..."
              />
            </div>
          </div>

          {/* Inglés */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">🇺🇸 English</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product name *
              </label>
              <input
                type="text"
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                className={`
                  text-black w-full px-3 py-2 border rounded-md
                  ${errors.name_en ? 'border-red-500' : 'border-gray-300'}
                `}
                placeholder="Premium Hoodie"
                required
              />
              {errors.name_en && (
                <p className="text-red-500 text-sm mt-1">{errors.name_en}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description_en}
                onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                rows={4}
                className="text-black w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Describe the product, materials, special features..."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========== TALLAS ========== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-black text-xl font-semibold mb-4">Tallas Disponibles *</h2>
        
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_SIZES.map((size) => (
            <label
              key={size}
              className={`
                text-black px-4 py-2 border-2 rounded-md cursor-pointer transition-colors
                ${formData.sizes.includes(size)
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            >
              <input
                type="checkbox"
                checked={formData.sizes.includes(size)}
                onChange={() => handleSizeToggle(size)}
                className="sr-only"
              />
              {size}
            </label>
          ))}
        </div>
        
        {errors.sizes && (
          <p className="text-red-500 text-sm mt-2">{errors.sizes}</p>
        )}
      </section>

      {/* ========== COLORES ========== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-black text-xl font-semibold mb-4">Colores Disponibles *</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {AVAILABLE_COLORS.map((color) => (
            <label
              key={color.value}
              className={`
                text-black px-4 py-2 border-2 rounded-md cursor-pointer transition-colors
                ${formData.colors.includes(color.value)
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
                }
              `}
            >
              <input
                type="checkbox"
                checked={formData.colors.includes(color.value)}
                onChange={() => handleColorToggle(color.value)}
                className="sr-only"
              />
              <div className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-full border"
                  style={{ backgroundColor: color.value }}
                />
                {color.name}
              </div>
            </label>
          ))}
        </div>
        
        {errors.colors && (
          <p className="text-red-500 text-sm mt-2">{errors.colors}</p>
        )}
      </section>

      {/* ========== IMÁGENES ========== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-black text-xl font-semibold mb-4">Imágenes del Producto *</h2>
        <p className="text-sm text-gray-600 mb-4">
          La primera imagen será la principal. Puedes arrastrarlas para reordenar.
        </p>
        
        <ImageUploader
          productId={product?.id ?? crypto.randomUUID()}
          existingImages={formData.images}
          onImagesChange={(images) => setFormData({ ...formData, images })}
          maxImages={5}
        />
        
        {errors.images && (
          <p className="text-red-500 text-sm mt-2">{errors.images}</p>
        )}
      </section>

      {/* ========== BOTONES ========== */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isPending}
          className={`
            px-6 py-3 bg-blue-600 text-white rounded-lg font-medium
            hover:bg-blue-700 transition-colors
            disabled:bg-gray-400 disabled:cursor-not-allowed
          `}
        >
          {isPending 
            ? 'Guardando...' 
            : product 
              ? 'Actualizar Producto' 
              : 'Crear Producto'
          }
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="text-black px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}