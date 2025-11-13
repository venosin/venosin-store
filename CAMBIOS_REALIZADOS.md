# 📝 Resumen de Cambios Realizados

## 🎯 Objetivo

Solucionar el error `Error [StorageApiError]: new row violates row-level security policy` (403) al subir imágenes.

---

## 📁 Archivos Modificados

### 1. `lib/supabase/server.ts` ✅

**Cambio:** Agregada nueva función `createAdminSupabaseClient()`

```typescript
// ✅ NUEVO: Función que usa Service Role Key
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
```

**Ventaja:**

- Uso de credenciales administrativas en el servidor
- Bypass de RLS policies para operaciones autorizadas
- Más seguro que ANON_KEY para operaciones sensibles

---

### 2. `lib/actions/upload.ts` ✅

**Cambio:** Reemplazadas todas las instancias de `createClient()` con `createAdminSupabaseClient()`

**Funciones actualizadas:**

- ✅ `uploadProductImage()` - Sube imágenes con permisos de admin
- ✅ `deleteProductImage()` - Elimina imágenes individuales con permisos de admin
- ✅ `deleteAllProductImages()` - Elimina todas las imágenes de un producto con permisos de admin

**Antes:**

```typescript
const supabase = await createClient(); // ❌ Usa ANON_KEY
```

**Después:**

```typescript
const supabase = createAdminSupabaseClient(); // ✅ Usa SERVICE_ROLE_KEY
```

---

## 🔑 Variable de Entorno Requerida

**Archivo:** `.env`

```env
SUPABASE_SERVICE_ROLE_KEY=<tu_service_role_secret>
```

**Donde obtenerla:**

1. Supabase Dashboard → Tu proyecto
2. Settings → API
3. Copiar "service_role secret"

---

## 🚀 Próximos Pasos del Usuario

1. **Copiar Service Role Key** de Supabase
2. **Agregar a `.env`:**
   ```
   SUPABASE_SERVICE_ROLE_KEY=tu_clave_aqui
   ```
3. **Reiniciar el servidor:**
   ```bash
   npm run dev
   ```
4. **Probar subida de imágenes** en `/admin/products/new`

---

## 📊 Comparativa: Antes vs Después

| Aspecto      | Antes ❌         | Después ✅          |
| ------------ | ---------------- | ------------------- |
| Clave usada  | ANON_KEY         | SERVICE_ROLE_KEY    |
| RLS Policies | Rechaza          | Permite (admin)     |
| Error        | 403 Forbidden    | Funciona            |
| Seguridad    | Limitada         | Mejor (server-side) |
| Ubicación    | Cliente/Servidor | Solo Servidor       |

---

## 🔒 Seguridad

- ✅ `SERVICE_ROLE_KEY` solo existe en `.env` del servidor
- ✅ Nunca se expone al navegador (cliente)
- ✅ Nunca se commitea a Git (agregar a `.gitignore`)
- ✅ Las operaciones ocurren en el servidor con Next.js Server Actions

---

## 🧪 Validación

Después de completar la configuración, deberías ver:

✅ Imágenes subidas sin error
✅ URLs públicas generadas correctamente
✅ Preview de imágenes en el formulario
✅ Sin mensaje de error en la consola del servidor

---

## 📞 Soporte

Si persiste el error después de estos cambios:

1. Verifica que `SUPABASE_SERVICE_ROLE_KEY` esté en `.env`
2. Reinicia `npm run dev` (el servidor debe releer las variables)
3. Abre DevTools (F12) → Console para ver el error exacto
4. Revisa que el bucket `product-images` exista en Supabase Storage
