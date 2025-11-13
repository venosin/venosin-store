# 🔐 Configuración de Permisos de Admin

## El Problema

```
Error: No tienes permisos para crear productos
```

La aplicación verifica si el usuario es "admin" antes de crear productos.

---

## Causa

La función `verifyAdmin()` en `lib/actions/products.ts` buscaba:
1. Un usuario autenticado ✅ (probablemente tienes)
2. Una tabla `profiles` con rol de admin ❌ (no existe aún)

Resultado: El usuario no era reconocido como admin → Error 403

---

## Solución Implementada (Desarrollo)

### Cambio en `lib/actions/products.ts`

```typescript
async function verifyAdmin(): Promise<boolean> {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  // EN DESARROLLO: Si estás logueado, eres admin
  if (process.env.NODE_ENV === 'development') {
    return !!user  // true si existe usuario
  }

  // EN PRODUCCIÓN: Verificar tabla profiles
  if (!user) return false
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return profile?.role === 'admin'
}
```

**Cambio:**
- ✅ **Desarrollo:** Si estás autenticado → eres admin
- ✅ **Producción:** Verifica tabla `profiles` (cuando la tengas)

---

## Cómo Funciona Ahora

```
1. ¿Estás en desarrollo (NODE_ENV)?
   ├─ SÍ → ¿Estás logueado?
   │   ├─ SÍ → ✅ Eres admin
   │   └─ NO → ❌ No eres admin
   └─ NO (Producción) → Verificar tabla profiles
```

---

## Qué Necesitas Hacer

### Para Desarrollo Ahora
✅ **Nada más** - Solo asegúrate de estar logueado

### Para Producción (Luego)
Necesitarás crear la tabla `profiles` en Supabase:

```sql
-- Crear tabla profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('admin', 'user')) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tu usuario como admin
INSERT INTO profiles (id, role) 
VALUES ('<tu_user_id>', 'admin');
```

---

## Verificación

Si ahora puedes crear productos:
✅ La solución funciona

---

## Próximo Paso: Configurar Roles Correctamente

Cuando tengas tiempo, crea la tabla `profiles` en Supabase para tener un sistema de roles correcto.

---

## Archivos Modificados

✅ `lib/actions/products.ts` - Actualizada función `verifyAdmin()`

---

## Nota Importante

Esta es una solución para **desarrollo**. Para **producción**, necesitarás:
1. Crear tabla `profiles`
2. Asignar roles a usuarios
3. Revertir esta lógica para verificar contra la tabla
