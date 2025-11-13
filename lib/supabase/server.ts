/**
 * ============================================
 * SUPABASE CLIENT (Server)
 * ============================================
 * Cliente de Supabase para usar en Server Components y API Routes.
 * Actualizado para Next.js 15/16 donde cookies() es async.
 */

import { createServerClient } from "@supabase/ssr";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Crea un cliente de Supabase para Server Components
 * Maneja cookies de autenticación automáticamente
 *
 * @returns Cliente de Supabase configurado para server-side
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // El servidor de Next.js puede fallar en middleware
            // Esto es esperado y seguro de ignorar
          }
        },
      },
    }
  );
}

/**
 * Crea un cliente de Supabase admin con Service Role Key
 * ¡IMPORTANTE! Solo usar en el servidor para operaciones privilegiadas
 *
 * CASOS DE USO:
 * - Subir archivos a Storage (admin operations)
 * - Operaciones en la base de datos que requieren permisos elevados
 * - Evitar conflictos de RLS policies
 *
 * @returns Cliente de Supabase como admin (servicio)
 */
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL in environment variables"
    );
  }

  return createAdminClient(url, serviceRoleKey);
}
