import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Vanosin Store
        </h1>
        
        <p className="text-xl text-gray-600">
          Tu tienda de ropa de lujo y marcas premium
        </p>

        <div className="flex gap-4 justify-center">
          <Link 
            href="/products"
            className="px-8 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
          >
            Ver Productos
          </Link>
          
          <Link 
            href="/auth/login"
            className="px-8 py-3 border-2 border-black rounded-lg hover:bg-gray-50 transition"
          >
            Iniciar Sesión
          </Link>
        </div>

        <div className="pt-8 text-sm text-gray-500">
          <p>✅ Backend configurado</p>
          <p>✅ Supabase conectado</p>
          <p>✅ Listo para desarrollar</p>
        </div>
      </div>
    </main>
  )
}