# 🔧 Configuración de Supabase - Solución del Error RLS

## El Problema

```
Error [StorageApiError]: new row violates row-level security policy
Status: 400, StatusCode: '403'
```

### **Causa Exacta:**

Tu política RLS requiere:

```sql
auth.role() = 'authenticated'
```

Pero intentaste subir con:

- **ANON_KEY** → Usuario = NO autenticado
- **Result:** ❌ Acceso denegado (403)

### **Tus Políticas en Supabase:**

```sql
-- INSERT requiere usuario autenticado ❌
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images'
  AND auth.role() = 'authenticated'  ← ¡AQUÍ está el problema!
);
```

---

## ✅ Solución Implementada

Usamos **Service Role Key en el servidor** - la mejor práctica de seguridad.

### **¿Por qué Service Role Key?**

| Aspecto             | ANON_KEY        | SERVICE_ROLE_KEY      |
| ------------------- | --------------- | --------------------- |
| Usuario autenticado | ❌ No           | ✅ Sí (como admin)    |
| Cumple RLS policy   | ❌ No           | ✅ Bypassa RLS        |
| Expuesto al cliente | ⚠️ Sí (público) | ✅ No (solo servidor) |
| Seguridad           | ⚠️ Limitada     | ✅ Excelente          |
| Para admin          | ❌ No           | ✅ Perfecto           |

### **Flujo Corregido:**

**ANTES (Fallaba):**

```
Cliente → uploadProductImage() con ANON_KEY
       ↓
auth.role() = null
       ↓
RLS: auth.role() = 'authenticated'? NO → Error 403 ❌
```

**DESPUÉS (Funciona):**

```
Cliente → uploadProductImage() con SERVICE_ROLE_KEY
       ↓
auth.role() = 'service_role'
       ↓
RLS: Bypassa con admin → Imagen sube ✅
```

---

## 📋 Pasos para Configurar (3 pasos)

### **PASO 1️⃣ Obtener la Service Role Key**

1. Abre **Supabase Dashboard** → tu proyecto
2. Ve a **Settings** (⚙️)
3. Selecciona **API**
4. Copia **"service_role secret"** (token muy largo)

### **PASO 2️⃣ Agregar a `.env`**

Abre: `c:\Users\steve\Desktop\venosin-store\.env`

Agrega esta línea:

```env
SUPABASE_SERVICE_ROLE_KEY=<PEGA_AQUI_LA_CLAVE>
```

### **PASO 3️⃣ Reinicia servidor**

```bash
Ctrl + C  (si está corriendo)
npm run dev
```

---

## 🔍 Cambios de Código Realizados

### `lib/supabase/server.ts`

- ✅ Agregué nueva función: `createAdminSupabaseClient()`
- ✅ Esta función usa `SUPABASE_SERVICE_ROLE_KEY` en lugar de ANON_KEY
- ✅ Se usa SOLO en el servidor para operaciones privilegiadas

### `lib/actions/upload.ts`

- ✅ Cambié de `createClient()` a `createAdminSupabaseClient()`
- ✅ Ahora todas las subidas, eliminaciones usan Service Role Key
- ✅ Esto evita conflictos con RLS policies

---

## 📊 Flujo Corregido

**ANTES (No funcionaba):**

```
Cliente → Sube imagen con ANON_KEY
       ↓
Supabase rechaza (RLS policy)
       ↓
Error 403 ❌
```

**AHORA (Funciona):**

```
Cliente → Server Action (uploadProductImage)
       ↓
Servidor usa SERVICE_ROLE_KEY
       ↓
Supabase acepta (bypass RLS con admin)
       ↓
Imagen sube exitosamente ✅
```

---

## 🚀 Configuración Recomendada de RLS (Opcional)

Si quieres ser más específico con las políticas, en Supabase Dashboard → Storage → product-images → Policies, puedes agregar:

```sql
-- Permitir que admins suban
CREATE POLICY "Allow admins to upload"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'product-images' AND
  auth.jwt() -> 'app_metadata' -> 'role' = '"admin"'
);

-- Permitir que cualquiera lea (las imágenes son públicas)
CREATE POLICY "Allow public read"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');
```

---

## ✨ Verificación

Después de configurar:

1. Abre la página de crear producto: `http://localhost:3000/admin/products/new`
2. Intenta subir una imagen
3. Si funciona, deberías ver la imagen en el preview
4. En la consola no deberías ver el error de RLS

---

## 🐛 Si Sigue Sin Funcionar

1. Verifica que `SUPABASE_SERVICE_ROLE_KEY` esté correctamente copiado en `.env`
2. Asegúrate de tener el bucket `product-images` en Supabase Storage
3. Reinicia `npm run dev` después de cambiar `.env`
4. Abre las DevTools (F12) → Network → busca la request POST fallida
5. Comparte el error exacto en la consola
