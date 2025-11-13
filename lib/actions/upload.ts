/**
 * ============================================
 * IMAGE UPLOAD SERVER ACTIONS
 * ============================================
 * Server Actions para subir, eliminar y gestionar imágenes en Supabase Storage.
 *
 * FLUJO:
 * 1. Usuario selecciona imágenes en el formulario
 * 2. Se suben a Supabase Storage en /products/{productId}/
 * 3. Se obtienen las URLs públicas
 * 4. Se guardan las URLs en el array de images del producto
 */

"use server";

import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";

type UploadResult =
  | { success: true; url: string }
  | { success: false; error: string };

/**
 * Sube una imagen de producto a Supabase Storage
 * IMPORTANTE: Usa Service Role Key para evitar conflictos de RLS
 *
 * @param formData - FormData conteniendo el archivo
 * @param productId - ID del producto (para organizar en carpetas)
 * @returns URL pública de la imagen o error
 */
export async function uploadProductImage(
  formData: FormData,
  productId: string
): Promise<UploadResult> {
  try {
    const file = formData.get("file") as File;

    if (!file) {
      return { success: false, error: "No se proporcionó ningún archivo" };
    }

    // Validar que sea una imagen
    if (!file.type.startsWith("image/")) {
      return { success: false, error: "El archivo debe ser una imagen" };
    }

    // Validar tamaño (5MB máximo)
    const maxSize = 5 * 1024 * 1024; // 5MB en bytes
    if (file.size > maxSize) {
      return {
        success: false,
        error: "La imagen no debe superar 5MB",
      };
    }

    // Usar cliente admin para evitar conflictos de RLS
    const supabase = createAdminSupabaseClient();

    // Generar nombre único para evitar colisiones
    const fileExt = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `products/${productId}/${fileName}`;

    // Convertir File a ArrayBuffer para Supabase
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Subir archivo con permisos de admin
    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(filePath, buffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false, // No sobrescribir si existe
      });

    if (error) {
      console.error("Supabase upload error:", error);
      return { success: false, error: "Error al subir la imagen" };
    }

    // Obtener URL pública
    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(data.path);

    return { success: true, url: urlData.publicUrl };
  } catch (error) {
    console.error("Upload error:", error);
    return {
      success: false,
      error: "Error inesperado al subir la imagen",
    };
  }
}

/**
 * Elimina una imagen del Storage
 * Usa Service Role Key para operaciones privilegiadas
 *
 * @param imageUrl - URL pública de la imagen a eliminar
 * @returns Resultado de la operación
 */
export async function deleteProductImage(
  imageUrl: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createAdminSupabaseClient();

    // Extraer el path de la URL pública
    // URL ejemplo: https://xxx.supabase.co/storage/v1/object/public/product-images/products/uuid/file.jpg
    const urlParts = imageUrl.split("/product-images/");
    if (urlParts.length !== 2) {
      return { success: false, error: "URL de imagen inválida" };
    }

    const filePath = urlParts[1];

    // Eliminar del storage con permisos de admin
    const { error } = await supabase.storage
      .from("product-images")
      .remove([filePath]);

    if (error) {
      console.error("Delete error:", error);
      return { success: false, error: "Error al eliminar la imagen" };
    }

    return { success: true };
  } catch (error) {
    console.error("Delete error:", error);
    return {
      success: false,
      error: "Error inesperado al eliminar la imagen",
    };
  }
}

/**
 * Elimina todas las imágenes de un producto
 * Útil cuando se elimina un producto completo
 * Usa Service Role Key para operaciones privilegiadas
 *
 * @param productId - ID del producto
 * @returns Resultado de la operación
 */
export async function deleteAllProductImages(
  productId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createAdminSupabaseClient();

    // Listar todos los archivos del producto
    const { data: files, error: listError } = await supabase.storage
      .from("product-images")
      .list(`products/${productId}`);

    if (listError) {
      return { success: false, error: "Error al listar imágenes" };
    }

    if (!files || files.length === 0) {
      return { success: true }; // No hay imágenes que eliminar
    }

    // Crear array de paths para eliminar
    const filePaths = files.map(
      (file: { name: string }) => `products/${productId}/${file.name}`
    );

    // Eliminar todos los archivos con permisos de admin
    const { error: deleteError } = await supabase.storage
      .from("product-images")
      .remove(filePaths);

    if (deleteError) {
      return { success: false, error: "Error al eliminar imágenes" };
    }

    return { success: true };
  } catch (error) {
    console.error("Delete all error:", error);
    return {
      success: false,
      error: "Error inesperado al eliminar imágenes",
    };
  }
}
