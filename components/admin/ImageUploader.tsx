/**
 * ============================================
 * IMAGE UPLOADER COMPONENT
 * ============================================
 * Componente para subir múltiples imágenes de productos.
 * 
 * CARACTERÍSTICAS:
 * - Drag & Drop
 * - Preview de imágenes
 * - Validación de tamaño y tipo
 * - Múltiples imágenes
 * - Eliminación individual
 */

'use client'

import { useState, useRef } from 'react'
import { uploadProductImage, deleteProductImage } from '@/lib/actions/upload'
import Image from 'next/image'

interface ImageUploaderProps {
  productId: string
  existingImages?: string[]
  onImagesChange: (images: string[]) => void
  maxImages?: number
}

export function ImageUploader({
  productId,
  existingImages = [],
  onImagesChange,
  maxImages = 5
}: ImageUploaderProps) {
  const [images, setImages] = useState<string[]>(existingImages)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /**
   * Maneja la subida de archivos
   */
  const handleFileUpload = async (files: FileList) => {
    // Validar número máximo de imágenes
    if (images.length + files.length > maxImages) {
      alert(`Solo puedes subir máximo ${maxImages} imágenes`)
      return
    }

    setUploading(true)

    try {
      // Subir cada archivo
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData()
        formData.append('file', file)
        
        const result = await uploadProductImage(formData, productId)
        
        if (result.success) {
          return result.url
        } else {
          console.error('Error uploading:', result.error)
          return null
        }
      })

      const uploadedUrls = await Promise.all(uploadPromises)
      const successfulUploads = uploadedUrls.filter((url): url is string => url !== null)

      // Actualizar estado con nuevas imágenes
      const newImages = [...images, ...successfulUploads]
      setImages(newImages)
      onImagesChange(newImages)

      if (successfulUploads.length < files.length) {
        alert('Algunas imágenes no se pudieron subir')
      }
      
    } catch (error) {
      console.error('Upload error:', error)
      alert('Error al subir las imágenes')
    } finally {
      setUploading(false)
    }
  }

  /**
   * Maneja el cambio en el input de archivo
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files)
    }
  }

  /**
   * Maneja el drag & drop
   */
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files)
    }
  }

  /**
   * Elimina una imagen
   */
  const handleRemoveImage = async (imageUrl: string, index: number) => {
    if (!confirm('¿Estás seguro de eliminar esta imagen?')) {
      return
    }

    try {
      // Eliminar del storage
      const result = await deleteProductImage(imageUrl)
      
      if (result.success) {
        // Actualizar estado
        const newImages = images.filter((_, i) => i !== index)
        setImages(newImages)
        onImagesChange(newImages)
      } else {
        alert('Error al eliminar la imagen')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Error al eliminar la imagen')
    }
  }

  return (
    <div className="space-y-4">
      {/* Zona de upload */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center
          transition-colors cursor-pointer
          ${dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
          ${uploading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          disabled={uploading}
        />

        <div className="space-y-2">
          {uploading ? (
            <>
              <div className="text-4xl">⏳</div>
              <p className="text-gray-600">Subiendo imágenes...</p>
            </>
          ) : (
            <>
              <div className="text-4xl">📸</div>
              <p className="text-gray-600">
                Arrastra imágenes aquí o haz clic para seleccionar
              </p>
              <p className="text-sm text-gray-500">
                Máximo {maxImages} imágenes · PNG, JPG, WEBP · Máx 5MB cada una
              </p>
            </>
          )}
        </div>
      </div>

      {/* Preview de imágenes */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {images.map((imageUrl, index) => (
            <div key={imageUrl} className="relative group">
              <div className="aspect-square relative rounded-lg overflow-hidden border-2 border-gray-200">
                <Image
                  src={imageUrl}
                  alt={`Producto ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
              
              {/* Botón de eliminar */}
              <button
                type="button"
                onClick={() => handleRemoveImage(imageUrl, index)}
                className="
                  absolute top-2 right-2 
                  bg-red-500 text-white rounded-full 
                  w-8 h-8 flex items-center justify-center
                  opacity-0 group-hover:opacity-100
                  transition-opacity
                  hover:bg-red-600
                "
                title="Eliminar imagen"
              >
                ✕
              </button>

              {/* Badge de imagen principal */}
              {index === 0 && (
                <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                  Principal
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Contador de imágenes */}
      <p className="text-sm text-gray-500">
        {images.length} de {maxImages} imágenes
      </p>
    </div>
  )
}