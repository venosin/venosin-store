# 📝 GUÍA VISUAL - Ejecutar SQL en Supabase

## Paso 1: Abre el SQL Editor

1. Ve a **Supabase Dashboard** → Tu proyecto
2. En el menú lateral, busca **SQL Editor** (o esquema de SQL)
3. Haz clic

```
Supabase Dashboard
├── Inicio
├── Autenticación
├── Base de Datos
│   ├── Tablas
│   ├── SQL Editor ← CLICK AQUÍ
│   ├── Copias de Seguridad
│   └── ...
└── ...
```

---

## Paso 2: Copia el SQL Mejorado

Copia **TODO** este SQL:

```sql
-- ============================================
-- SISTEMA DE ROLES - MEJORADO
-- Descripción: Agrega roles de usuario (admin, customer)
-- ============================================

-- 1. Agregar columna de role a profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'customer' 
CHECK (role IN ('admin', 'customer'));

-- 2. Crear índice para búsquedas rápidas por role
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- 3. Actualizar política de profiles para que admins vean todo
CREATE POLICY IF NOT EXISTS "Admins can view all profiles" 
  ON profiles FOR SELECT 
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
  );

-- 4. Políticas para que admins puedan gestionar productos
CREATE POLICY IF NOT EXISTS "Admins can insert products" 
  ON products FOR INSERT 
  WITH CHECK (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
  );

CREATE POLICY IF NOT EXISTS "Admins can update products" 
  ON products FOR UPDATE 
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
  );

CREATE POLICY IF NOT EXISTS "Admins can delete products" 
  ON products FOR DELETE 
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
  );

-- 5. Políticas para categorías
CREATE POLICY IF NOT EXISTS "Admins can manage categories" 
  ON categories FOR ALL 
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
  );

-- 6. Función para verificar si un usuario es admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  );
END;
$$;

COMMENT ON FUNCTION is_admin() IS 'Verifica si el usuario actual es admin';
```

---

## Paso 3: Pega en el Editor

En la página SQL Editor de Supabase:

```
┌─────────────────────────────────────────────┐
│ SQL Editor                                  │
├─────────────────────────────────────────────┤
│ [Pega el SQL aquí]                          │
│                                             │
│                                             │
│                                             │
│                          [Ejecutar] [✓Ctrl+Shift+Enter]
└─────────────────────────────────────────────┘
```

---

## Paso 4: Ejecuta el SQL

**Opción 1 - Botón:**
```
Haz clic en el botón azul "Ejecutar" o "Run"
```

**Opción 2 - Atajo de teclado:**
```
Ctrl + Shift + Enter
```

**Espera a que termine...**

```
✓ Consulta ejecutada exitosamente
```

---

## Paso 5: Asigna tu rol de Admin

Después de que el SQL anterior se ejecute exitosamente, ejecuta **ESTE SQL** en el editor:

```sql
-- Reemplaza 'tu@email.com' con tu email real
UPDATE profiles SET role = 'admin' 
WHERE id = (SELECT id FROM auth.users WHERE email = 'tu@email.com');
```

**Ejemplo:**
```sql
UPDATE profiles SET role = 'admin' 
WHERE id = (SELECT id FROM auth.users WHERE email = 'steve@example.com');
```

**Resultado esperado:**
```
✓ Consulta ejecutada exitosamente
```

---

## ✅ Verificación

### Ver si la columna "role" existe

En Supabase Dashboard → **Base de Datos** → **Tablas**:

```
Busca "profiles" en la lista
├── id
├── full_name
├── phone
├── shipping_address
├── role ← ¿ESTÁ? ✅
└── ...
```

### Ver si tu usuario tiene rol "admin"

En SQL Editor, ejecuta:

```sql
SELECT id, role FROM profiles 
WHERE id = (SELECT id FROM auth.users WHERE email = 'tu@email.com');
```

**Resultado esperado:**
```
┌──────────────────────────┬────────┐
│ id                       │ role   │
├──────────────────────────┼────────┤
│ 123e4567-e89b-12d3-a456  │ admin  │
└──────────────────────────┴────────┘
```

---

## 🐛 Si Algo Falla

### Error: "Column already exists"
```
ERROR: column "role" of relation "profiles" already exists
```

**Solución:** Es normal si ya lo habías ejecutado. Ignora este error.

### Error: "Syntax error"
```
ERROR: syntax error at or near...
```

**Solución:** 
- Verifica que copiaste TODO el SQL
- No borres nada accidentalmente
- Vuelve a intentar

### Error: "Permission denied"
```
ERROR: permission denied for schema public
```

**Solución:**
- Verifica que estés logueado en Supabase
- Que el proyecto es el correcto
- Ejecuta como usuario con permisos

---

## 🎯 Resumen

| Paso | Tarea | Resultado |
|------|-------|-----------|
| 1 | Abre SQL Editor | ✅ |
| 2 | Copia SQL mejorado | ✅ |
| 3 | Pega en editor | ✅ |
| 4 | Ejecuta (Ctrl+Shift+Enter) | ✅ Exitosamente |
| 5 | Asigna rol admin | ✅ role = 'admin' |
| 6 | Verifica columna existe | ✅ role en profiles |

---

## 🎉 Resultado Final

Después de completar estos pasos:

✅ Tabla `profiles` tiene columna `role`
✅ Tu usuario tiene rol `admin`
✅ Las políticas de RLS están configuradas
✅ Puedes crear productos sin error

---

**Próximo paso:** Ejecuta el SQL y avísame si hay errores 👍
