/**
 * ============================================
 * SUPABASE CLIENT (Browser)
 * ============================================
 * Cliente de Supabase para usar en Client Components.
 * 
 * USO:
 * - Componentes que usen "use client"
 * - Interacciones del usuario en el navegador
 * - Operaciones en tiempo real
 * 
 * IMPORTANTE: Este cliente solo debe usarse en el navegador,
 * nunca en Server Components o API Routes.
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '../supabase/database.types'

let client: ReturnType<typeof createBrowserClient<Database>> | undefined

/**
 * Crea o retorna el cliente de Supabase para el navegador
 * Usa singleton pattern para evitar crear múltiples instancias
 * 
 * @returns Cliente de Supabase configurado
 */
export function createClient() {
  if (client) {
    return client
  }

  client = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  return client
}

/**
 * Tipo del cliente de Supabase para usar en type annotations
 */
export type SupabaseClient = ReturnType<typeof createClient>