/**
 * ============================================
 * DATABASE TYPES
 * ============================================
 * Tipos TypeScript que reflejan el schema de Supabase.
 * Estos tipos aseguran type-safety en toda la aplicación.
 * 
 * IMPORTANTE: Mantener sincronizados con el schema de Supabase.
 * Si cambias las tablas en Supabase, actualiza estos tipos.
 */

/**
 * Representa las traducciones de un producto en múltiples idiomas
 */
export interface ProductTranslations {
  es: {
    name: string
    description: string
  }
  en: {
    name: string
    description: string
  }
}

/**
 * Producto tal como existe en la base de datos
 */
export interface Product {
  id: string
  price: number
  brand: string
  category: string
  sizes: string[]
  colors: string[]
  stock: number
  images: string[]
  is_luxury: boolean
  featured: boolean
  translations: ProductTranslations
  created_at: string
  updated_at: string
}

/**
 * Perfil de usuario (información adicional a auth.users)
 */
export interface Profile {
  id: string
  full_name: string
  phone: string | null
  shipping_address: ShippingAddress | null
  created_at: string
  updated_at: string
}

/**
 * Dirección de envío estructurada
 */
export interface ShippingAddress {
  street: string
  city: string
  state: string
  country: string
  postal_code: string
  additional_info?: string
}

/**
 * Estados posibles de una orden
 */
export type OrderStatus = 
  | 'pending'    // Esperando pago
  | 'paid'       // Pagada, esperando procesamiento
  | 'processing' // En preparación
  | 'shipped'    // Enviada
  | 'delivered'  // Entregada
  | 'cancelled'  // Cancelada

/**
 * Orden de compra
 */
export interface Order {
  id: string
  user_id: string
  status: OrderStatus
  total: number
  shipping_address: ShippingAddress
  payment_method: string | null
  tracking_number: string | null
  created_at: string
  updated_at: string
}

/**
 * Item individual de una orden
 * Incluye snapshot del producto por si se elimina después
 */
export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_snapshot: Product // Información del producto al momento de la compra
  quantity: number
  size: string | null
  color: string | null
  unit_price: number
  subtotal: number
  created_at: string
}

/**
 * Item del carrito de compras
 */
export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  size: string | null
  color: string | null
  created_at: string
  updated_at: string
  // Relación con producto (join)
  product?: Product
}

/**
 * Categoría de productos
 */
export interface Category {
  id: string
  slug: string
  translations: {
    es: { name: string; description: string }
    en: { name: string; description: string }
  }
  image_url: string | null
  is_active: boolean
  sort_order: number
  created_at: string
}