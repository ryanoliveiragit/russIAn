"use client"
import React, { useRef, useCallback } from "react"
import { ImageIcon } from "lucide-react"
import type { ImageAttachment } from "./types"

interface ImageUploadProps {
  onImagesSelected: (images: ImageAttachment[]) => void
  disabled: boolean
  maxImages?: number
  maxSizeMB?: number
}

export const ImageUpload: React.FC<ImageUploadProps> = React.memo(
  ({ onImagesSelected, disabled, maxImages = 5, maxSizeMB = 10 }) => {
    const fileInputRef = useRef<HTMLInputElement>(null)

    const imageToBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
    }

    const processFiles = useCallback(
      async (files: File[]) => {
        const imageFiles = files.filter((file) => file.type.startsWith("image/"))

        if (imageFiles.length !== files.length) {
          console.warn("Alguns arquivos não são imagens e foram ignorados")
        }

        if (imageFiles.length === 0) return

        if (imageFiles.length > maxImages) {
          console.warn(`Máximo de ${maxImages} imagens permitidas`)
          imageFiles.splice(maxImages)
        }

        try {
          const processedImages: ImageAttachment[] = []

          for (const file of imageFiles) {
            if (file.size > maxSizeMB * 1024 * 1024) {
              console.warn(`Arquivo ${file.name} muito grande (máximo ${maxSizeMB}MB)`)
              continue
            }

            const base64 = await imageToBase64(file)

            processedImages.push({
              base64,
              mimeType: file.type,
              fileName: file.name,
              size: file.size,
              preview: base64,
            })
          }

          if (processedImages.length > 0) {
            onImagesSelected(processedImages)
          }

          if (fileInputRef.current) {
            fileInputRef.current.value = ""
          }
        } catch (error) {
          console.error("Erro ao processar imagens:", error)
        }
      },
      [maxImages, maxSizeMB, onImagesSelected],
    )

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      await processFiles(files)
    }

    // 🆕 FUNÇÃO PARA LIDAR COM PASTE DE IMAGENS
    const handlePaste = useCallback(
      async (e: ClipboardEvent) => {
        if (disabled) return

        const items = Array.from(e.clipboardData?.items || [])
        const imageItems = items.filter((item) => item.type.startsWith("image/"))

        if (imageItems.length === 0) return

        e.preventDefault()

        const files: File[] = []
        for (const item of imageItems) {
          const file = item.getAsFile()
          if (file) files.push(file)
        }

        if (files.length > 0) {
          await processFiles(files)
        }
      },
      [disabled, processFiles],
    )

    // 🆕 ADICIONAR EVENT LISTENER PARA PASTE
    React.useEffect(() => {
      document.addEventListener("paste", handlePaste)
      return () => document.removeEventListener("paste", handlePaste)
    }, [handlePaste])

    return (
      <>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="p-2 lg:p-2.5 text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-xl transition-colors shrink-0 group disabled:opacity-50 disabled:cursor-not-allowed"
          title="Adicionar imagem (ou Ctrl+V para colar)"
        >
          <ImageIcon size={16} className="lg:w-5 lg:h-5 group-hover:scale-110 transition-transform duration-200" />
        </button>
      </>
    )
  },
)

ImageUpload.displayName = "ImageUpload"
