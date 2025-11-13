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
  translations: {
    es: {
      name: string
      description: string
    }
    en: {
      name: string
      description: string
    }
  }
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  full_name: string
  phone: string
  shipping_address: any
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  user_id: string
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  total: number
  shipping_address: any
  payment_method: string
  tracking_number?: string
  created_at: string
  updated_at: string
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  size?: string
  color?: string
  created_at: string
  updated_at: string
  product?: Product
}