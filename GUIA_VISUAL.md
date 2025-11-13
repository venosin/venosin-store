# 📸 GUÍA VISUAL - Configuración en 3 Pasos

## PASO 1️⃣: Obtener la Clave

### Haz clic en el proyecto en Supabase

```
Supabase Dashboard
├── Tu proyecto "venosin-store"
│   └── Click aquí
```

### Ve a Settings

```
Supabase Dashboard
├── Tu proyecto
│   ├── Inicio
│   ├── Editor SQL
│   ├── Auth
│   ├── Storage ← (donde están tus imágenes)
│   ├── Settings ← CLICK AQUÍ ⚙️
│   └── ...
```

### Abre API

```
Settings
├── General
├── API ← CLICK AQUÍ
├── Billing
└── ...
```

### Copia service_role secret

```
Project API Keys
├── Project URL: https://niudrxfxzcrgcjzccgxk.supabase.co
│   [Copy URL]
│
├── anon public: eyJhbGciOiJIUzI1Ni...
│   [Copy] (NO COPIAR)
│
└── service_role secret: eyJhbGciOiJIUzI1Ni...  ← ESTA
    [Copy] ← CLICKEA AQUÍ

    Resultado: Clave copiada al portapapeles ✅
```

**Clave copiada:** `eyJhbGciOiJIUzI1NiIsInR5cCI...` (muy larga)

---

## PASO 2️⃣: Agregar a `.env`

### Abre el archivo `.env`

**Ubicación:**

```
c:\Users\steve\Desktop\venosin-store\.env
```

**Contenido actual:**

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://niudrxfxzcrgcjzccgxk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pdWRyeGZ4emNyZ2NqemNjZ3hrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MDk2NzAsImV4cCI6MjA3ODM4NTY3MH0.p0OmzEZAEt_KrEdJ0124U1uCuOtkk_Z-m7iXrxH_9D0

# URL de la app (para producción)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Agrega esta línea

Ubícate **después de `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`** (línea 3)

Agrega una línea nueva:

```env
SUPABASE_SERVICE_ROLE_KEY=<PEGA_LA_CLAVE_QUE_COPIASTE>
```

### Resultado final

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://niudrxfxzcrgcjzccgxk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pdWRyeGZ4emNyZ2NqemNjZ3hrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MDk2NzAsImV4cCI6MjA3ODM4NTY3MH0.p0OmzEZAEt_KrEdJ0124U1uCuOtkk_Z-m7iXrxH_9D0
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pdWRyeGZ4emNyZ2NqemNjZ3hrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjgwOTY3MCwiZXhwIjoyMDc4Mzg1NjcwfQ.abcdef123456789...

# URL de la app (para producción)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**✅ Guarda el archivo (Ctrl+S)**

---

## PASO 3️⃣: Reiniciar Servidor

### En la terminal (PowerShell)

```powershell
# Si ves esto:
npm run dev

> venosin-store@0.1.0 dev
> next dev

▲ Next.js 16.0.2
...
√ Ready in 2.3s
```

### Presiona Ctrl+C para detener

```powershell
C:\Users\steve\Desktop\venosin-store> npm run dev
▲ Next.js 16.0.2
√ Ready in 2.3s
^C  ← PRESIONA AQUÍ (Ctrl+C)

^CTerminated batch job (Y/N)? Y
C:\Users\steve\Desktop\venosin-store>
```

### Reinicia el servidor

```powershell
C:\Users\steve\Desktop\venosin-store> npm run dev

> venosin-store@0.1.0 dev
> next dev

▲ Next.js 16.0.2 (Turbopack)
- Local:        http://localhost:3000
- Network:      http://172.28.80.1:3000

√ Ready in 2.3s  ← ¡LISTO!
```

**✅ El servidor está leyendo la nueva variable de entorno**

---

## VERIFICA QUE FUNCIONA

### Abre el navegador

```
http://localhost:3000/admin/products/new
```

### Intenta subir una imagen

```
Página: Crear Nuevo Producto
├── Nombre
├── Descripción
├── ...
└── 📸 Zona de imágenes ← PRUEBA AQUÍ
    ├── Drag & Drop
    └── O haz click para seleccionar

Resultado esperado:
✅ Imagen se sube sin error
✅ Aparece el preview
✅ No hay error de RLS en la consola
```

### Si ves el error

```
Console (F12 → Console):

❌ Supabase upload error: new row violates row-level security policy
    Status: 400, StatusCode: '403'

SOLUCIÓN:
1. ¿Copiaste la clave completa?
2. ¿Guardaste el .env (Ctrl+S)?
3. ¿Reiniciaste npm run dev?
4. ¿Esperaste a que terminara de compilar?
```

---

## Resumen Visual

```
┌─────────────────────────────────────────────┐
│  PASO 1: Supabase → Settings → API         │
│  └─ Copiar "service_role secret"           │
│                                             │
│  PASO 2: Archivo .env → Agregar línea      │
│  └─ SUPABASE_SERVICE_ROLE_KEY=...          │
│                                             │
│  PASO 3: Terminal → npm run dev             │
│  └─ Presiona Ctrl+C y reinicia             │
│                                             │
│  RESULTADO: ✅ Imágenes suben sin error     │
└─────────────────────────────────────────────┘
```

---

## ⏱️ Tiempo Total: ~5 minutos

```
Paso 1 (Copiar clave):        2 minutos
Paso 2 (Agregar a .env):      1 minuto
Paso 3 (Reiniciar servidor):  2 minutos
───────────────────────────────────────
Total:                         ~5 minutos
```

---

## 🎯 Después de Completar

```
✅ Puedes subir imágenes
✅ El preview funciona
✅ Las imágenes se guardan en Supabase Storage
✅ Puedes crear productos con imágenes
✅ Puedes editar productos
✅ Puedes eliminar imágenes
```

---

## 📞 Si Algo Falla

**Error 1: "Missing SUPABASE_SERVICE_ROLE_KEY"**

- Solución: Revisa que agregaste la línea al `.env`

**Error 2: "new row violates row-level security" (sigue apareciendo)**

- Solución: Reinicia `npm run dev` después de cambiar `.env`

**Error 3: "Cannot find the .env file"**

- Solución: Verifica la ruta: `c:\Users\steve\Desktop\venosin-store\.env`

**Error 4: Imagen no sube pero tampoco hay error**

- Solución: Abre F12 → Console → busca el error real

---

## ✨ ¡Listo!

Ya tienes todo configurado. Solo necesitas:

1. Copiar la clave de Supabase
2. Agregar al `.env`
3. Reiniciar el servidor

**¡Debería funcionar inmediatamente!** 🚀
