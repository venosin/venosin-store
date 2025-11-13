/**
 * ============================================
 * PRODUCT SERVER ACTIONS
 * ============================================
 * Server Actions para operaciones CRUD de productos.
 * Estas funciones se ejecutan en el servidor y son type-safe.
 * 
 * BENEFICIOS:
 * - No necesitas crear API routes manualmente
 * - Type-safe automático
 * - Mejor performance
 * - Más seguro (no expuesto al cliente)
 */

'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Product } from '@/lib/types/database.types'

/**
 * Tipo para crear un nuevo producto
 * Omitimos campos autogenerados
 */
export type CreateProductInput = Omit<Product, 'id' | 'created_at' | 'updated_at'>

/**
 * Tipo para actualizar un producto existente
 * Todos los campos son opcionales excepto translations
 */
export type UpdateProductInput = Partial<CreateProductInput> & {
  translations: Product['translations']
}

/**
 * Resultado de una operación que puede fallar
 */
type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string }

/**
 * Verifica si el usuario actual es admin
 * 
 * DESARROLLO: Esta función está simplificada para desarrollo.
 * En producción, deberías verificar contra la tabla 'profiles'.
 * 
 * @returns true si es admin, false si no
 */
async function verifyAdmin(): Promise<boolean> {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  // En desarrollo, permitir si el usuario está autenticado
  if (process.env.NODE_ENV === 'development') {
    return !!user  // true si existe usuario, false si no
  }

  // En producción, verificar rol en tabla profiles
  if (!user) return false

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return profile?.role === 'admin'
}

/**
 * Obtiene todos los productos
 * Usado en la lista de productos del admin
 * 
 * @returns Lista de productos o error
 */
export async function getProducts(): Promise<ActionResult<Product[]>> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: data as Product[] }
  } catch (error) {
    console.error('Error fetching products:', error)
    return { 
      success: false, 
      error: 'Error al obtener productos' 
    }
  }
}

/**
 * Obtiene un producto por ID
 * 
 * @param id - UUID del producto
 * @returns Producto o error
 */
export async function getProductById(id: string): Promise<ActionResult<Product>> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    return { success: true, data: data as Product }
  } catch (error) {
    console.error('Error fetching product:', error)
    return { 
      success: false, 
      error: 'Producto no encontrado' 
    }
  }
}

/**
 * Crea un nuevo producto
 * Solo admins pueden ejecutar esta acción
 * 
 * @param product - Datos del producto a crear
 * @returns Producto creado o error
 */
export async function createProduct(
  product: CreateProductInput
): Promise<ActionResult<Product>> {
  try {
    // Verificar permisos de admin
    const isAdmin = await verifyAdmin()
    if (!isAdmin) {
      return { 
        success: false, 
        error: 'No tienes permisos para crear productos' 
      }
    }

    const supabase = await createClient()

    // Validar datos básicos
    if (!product.translations.es.name || !product.translations.en.name) {
      return { 
        success: false, 
        error: 'El nombre es requerido en ambos idiomas' 
      }
    }

    if (product.price <= 0) {
      return { 
        success: false, 
        error: 'El precio debe ser mayor a 0' 
      }
    }

    if (product.stock < 0) {
      return { 
        success: false, 
        error: 'El stock no puede ser negativo' 
      }
    }

    // Insertar producto
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single()

    if (error) throw error

    // Revalidar la página de productos para mostrar el nuevo producto
    revalidatePath('/admin/products')
    revalidatePath('/products')

    return { success: true, data: data as Product }
  } catch (error) {
    console.error('Error creating product:', error)
    return { 
      success: false, 
      error: 'Error al crear el producto' 
    }
  }
}

/**
 * Actualiza un producto existente
 * Solo admins pueden ejecutar esta acción
 * 
 * @param id - UUID del producto a actualizar
 * @param updates - Campos a actualizar
 * @returns Producto actualizado o error
 */
export async function updateProduct(
  id: string,
  updates: UpdateProductInput
): Promise<ActionResult<Product>> {
  try {
    // Verificar permisos de admin
    const isAdmin = await verifyAdmin()
    if (!isAdmin) {
      return { 
        success: false, 
        error: 'No tienes permisos para actualizar productos' 
      }
    }

    const supabase = await createClient()

    // Validar precio si se actualiza
    if (updates.price !== undefined && updates.price <= 0) {
      return { 
        success: false, 
        error: 'El precio debe ser mayor a 0' 
      }
    }

    // Validar stock si se actualiza
    if (updates.stock !== undefined && updates.stock < 0) {
      return { 
        success: false, 
        error: 'El stock no puede ser negativo' 
      }
    }

    // Actualizar producto
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    // Revalidar páginas afectadas
    revalidatePath('/admin/products')
    revalidatePath(`/admin/products/${id}/edit`)
    revalidatePath('/products')
    revalidatePath(`/products/${id}`)

    return { success: true, data: data as Product }
  } catch (error) {
    console.error('Error updating product:', error)
    return { 
      success: false, 
      error: 'Error al actualizar el producto' 
    }
  }
}

/**
 * Elimina un producto
 * Solo admins pueden ejecutar esta acción
 * 
 * NOTA: Esto también eliminará las imágenes asociadas si configuraste
 * ON DELETE CASCADE en el storage
 * 
 * @param id - UUID del producto a eliminar
 * @returns Resultado de la operación
 */
export async function deleteProduct(id: string): Promise<ActionResult<null>> {
  try {
    // Verificar permisos de admin
    const isAdmin = await verifyAdmin()
    if (!isAdmin) {
      return { 
        success: false, 
        error: 'No tienes permisos para eliminar productos' 
      }
    }

    const supabase = await createClient()

    // TODO: Eliminar imágenes del storage antes de eliminar el producto
    // const { data: product } = await supabase
    //   .from('products')
    //   .select('images')
    //   .eq('id', id)
    //   .single()
    
    // if (product?.images) {
    //   await deleteProductImages(id, product.images)
    // }

    // Eliminar producto
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) throw error

    // Revalidar páginas
    revalidatePath('/admin/products')
    revalidatePath('/products')

    return { success: true, data: null }
  } catch (error) {
    console.error('Error deleting product:', error)
    return { 
      success: false, 
      error: 'Error al eliminar el producto' 
    }
  }
}

/**
 * Busca productos por nombre, marca o categoría
 * 
 * @param query - Término de búsqueda
 * @returns Productos que coinciden con la búsqueda
 */
export async function searchProducts(query: string): Promise<ActionResult<Product[]>> {
  try {
    const supabase = await createClient()

    // Buscar en nombre (ambos idiomas), marca y categoría
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`brand.ilike.%${query}%,category.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Filtrar también por nombre en translations (hacemos esto en JS porque JSONB ilike es complicado)
    const filtered = (data as Product[]).filter(product => 
      product.translations.es.name.toLowerCase().includes(query.toLowerCase()) ||
      product.translations.en.name.toLowerCase().includes(query.toLowerCase())
    )

    return { success: true, data: filtered }
  } catch (error) {
    console.error('Error searching products:', error)
    return { 
      success: false, 
      error: 'Error al buscar productos' 
    }
  }
}