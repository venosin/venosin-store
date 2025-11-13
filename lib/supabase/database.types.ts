/**
 * ============================================
 * SUPABASE DATABASE TYPES
 * ============================================
 * Este archivo contiene los tipos generados automáticamente
 * desde el schema de Supabase.
 * 
 * TODO: En producción, generar estos tipos automáticamente usando:
 * npx supabase gen types typescript --project-id "tu-project-id" > lib/supabase/database.types.ts
 * 
 * Por ahora usamos tipos manuales que coinciden con nuestro schema.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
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
          translations: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['products']['Insert']>
      }
      // Agregar más tablas según sea necesario
    }
  }
}