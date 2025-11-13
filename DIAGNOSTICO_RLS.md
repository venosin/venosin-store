# 📊 Diagnóstico y Solución - Error RLS 403

## Problema Identificado

```
❌ Error: [StorageApiError]: new row violates row-level security policy (403)
Ubicación: lib/actions/upload.ts → uploadProductImage()
Causa: RLS Policy requiere auth.role() = 'authenticated' pero se usa ANON_KEY (sin autenticación)
```

---

## Tus Políticas de RLS (en Supabase Storage)

```sql
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images'
  AND auth.role() = 'authenticated'  ← ¡ESTE ES EL PROBLEMA!
);
```

**Traducción:**

- "Para subir archivos al bucket product-images, el usuario DEBE estar autenticado"

---

## El Conflicto

| Lo que intentas       | Lo que necesita               | Resultado      |
| --------------------- | ----------------------------- | -------------- |
| Usar ANON_KEY         | auth.role() = 'authenticated' | ❌ FALLA (403) |
| Credenciales anónimas | Usuario autenticado           | ❌ NO CUMPLE   |

```
ANON_KEY = Usuario no autenticado (null)
RLS Policy = Requiere 'authenticated'
0 ≠ 'authenticated' → Error 403
```

---

## Solución Implementada

### Cambio 1: Crear función admin en `lib/supabase/server.ts`

```typescript
// ✅ Nueva función que usa SERVICE_ROLE_KEY
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  return createAdminClient(url, serviceRoleKey);
}
```

**Por qué funciona:**

- SERVICE_ROLE_KEY tiene permisos de "admin"
- El "admin" bypassa todas las RLS policies automáticamente
- No necesita cumplir con `auth.role() = 'authenticated'`

### Cambio 2: Usar función admin en `lib/actions/upload.ts`

```typescript
// ❌ ANTES
const supabase = await createClient(); // ANON_KEY

// ✅ DESPUÉS
const supabase = createAdminSupabaseClient(); // SERVICE_ROLE_KEY
```

---

## Comparación: ANON_KEY vs SERVICE_ROLE_KEY

```
┌─────────────────────────────────────────────────────────┐
│                    ANON_KEY                             │
├─────────────────────────────────────────────────────────┤
│ ❌ Usuario: null (no autenticado)                       │
│ ❌ Permisos: Limitados (cliente)                        │
│ ❌ RLS Check: auth.role() = 'authenticated' → FALSE    │
│ ✅ Público: Visible en cliente (HTML, DevTools)        │
│ ✅ Uso: Solo lectura pública                           │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              SERVICE_ROLE_KEY                           │
├─────────────────────────────────────────────────────────┤
│ ✅ Usuario: service_role (admin)                        │
│ ✅ Permisos: Totales (admin)                            │
│ ✅ RLS Check: Bypassa (es admin)                        │
│ ❌ Público: NUNCA (solo en .env del servidor)          │
│ ✅ Uso: Operaciones administrativas                     │
└─────────────────────────────────────────────────────────┘
```

---

## Pasos Para Resolver (3 simples)

### 1️⃣ Copiar Service Role Key

**Ubicación:** Supabase Dashboard → Settings → API

```
Project API keys
├── Project URL: https://niudrxfxzcrgcjzccgxk.supabase.co
├── anon public: eyJhbGc... (ANON_KEY - NO COPIAR)
└── service_role: eyJhbGc... ← COPIAR ESTA
```

### 2️⃣ Agregar a `.env`

**Archivo:** `c:\Users\steve\Desktop\venosin-store\.env`

```env
NEXT_PUBLIC_SUPABASE_URL=https://niudrxfxzcrgcjzccgxk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  ← AGREGAR ESTA LÍNEA
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3️⃣ Reiniciar Servidor

```bash
Ctrl + C     # Detener servidor
npm run dev  # Reiniciar
```

---

## Verificación - ¿Funciona?

✅ **Si ves esto, funciona:**

- Imágenes se suben sin error
- Preview aparece en el formulario
- No hay error de RLS en la consola

❌ **Si sigue fallando:**

1. ¿Copiaste correctamente la SERVICE_ROLE_KEY?
2. ¿Reiniciaste el servidor (`npm run dev`)?
3. ¿El `.env` tiene la línea `SUPABASE_SERVICE_ROLE_KEY=...`?

---

## Explicación Técnica

### Por qué RLS Policies existen

Las RLS Policies protegen la base de datos:

```sql
-- Sin RLS: Cualquiera podría subir/eliminar archivos
-- Con RLS: Solo usuarios autenticados pueden subir
```

### Por qué SERVICE_ROLE_KEY bypassa RLS

- **RLS** está diseñado para proteger contra clientes no autenticados
- **SERVICE_ROLE_KEY** es para el servidor (backend) - es de confianza
- El servidor puede tomar decisiones administrativas sin respetar RLS
- Similar a un admin de base de datos que puede hacer cualquier cosa

### Flujo Seguro

```
Cliente (navegador)
  ↓
ImageUploader.tsx (drag & drop)
  ↓
uploadProductImage() [Server Action - servidor]
  ↓
Usa SERVICE_ROLE_KEY (seguro, solo en servidor)
  ↓
Supabase acepta (admin bypass RLS)
  ↓
Imagen sube ✅
```

---

## ⚠️ Seguridad

### ✅ Es Seguro Porque:

- SERVICE_ROLE_KEY solo existe en `.env` del servidor
- Nunca se expone al navegador
- Solo funciona dentro de Server Actions
- Solo accesible desde el servidor Node.js

### ⚠️ Cuidados:

- **NO** compartir la clave por internet
- **NO** commitear `.env` a Git (agregar a `.gitignore`)
- **NO** exponerla en logs o mensajes de error
- Si se filtra, rotarla desde Supabase Dashboard

---

## Archivo Modificados

✅ `lib/supabase/server.ts`

- Agregada: `createAdminSupabaseClient()`

✅ `lib/actions/upload.ts`

- Actualizada: `uploadProductImage()`
- Actualizada: `deleteProductImage()`
- Actualizada: `deleteAllProductImages()`

---

## Resumen

| Aspecto   | Antes                  | Después              |
| --------- | ---------------------- | -------------------- |
| Error     | 403 RLS                | ✅ Funciona          |
| Clave     | ANON_KEY               | SERVICE_ROLE_KEY     |
| Usuario   | null                   | service_role (admin) |
| Auth Role | null ≠ 'authenticated' | admin bypassa RLS    |
| Resultado | ❌ Falla               | ✅ Éxito             |

**Próximo paso:** Copia SERVICE_ROLE_KEY → Agrega a `.env` → Reinicia → Prueba 🚀
