"use client"
import React, { useEffect } from "react"
import { X, Download, ZoomIn, ZoomOut, RotateCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ImageAttachment } from "./types"
import { formatFileSize } from "./utils"

interface ImageModalProps {
  image: ImageAttachment | null
  isOpen: boolean
  onClose: () => void
}

export const ImageModal: React.FC<ImageModalProps> = ({ image, isOpen, onClose }) => {
  const [zoom, setZoom] = React.useState(1)
  const [rotation, setRotation] = React.useState(0)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape)
      document.body.style.overflow = "hidden"
    }

    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = "unset"
    }
  }, [isOpen, onClose])

  const handleDownload = () => {
    if (!image) return

    const link = document.createElement("a")
    link.href = image.base64
    link.download = image.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.25))
  }

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360)
  }

  const resetTransforms = () => {
    setZoom(1)
    setRotation(0)
  }

  if (!isOpen || !image) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative z-10 max-w-[95vw] max-h-[95vh] bg-background rounded-lg shadow-2xl border border-border/50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/50 bg-muted/30">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate" title={image.fileName}>
              {image.fileName}
            </h3>
            <p className="text-sm text-muted-foreground">
              {formatFileSize(image.size)} • {image.mimeType}
            </p>
          </div>

          <div className="flex items-center gap-2 ml-4">
            <Button variant="ghost" size="sm" onClick={handleZoomOut} disabled={zoom <= 0.25} title="Diminuir zoom">
              <ZoomOut size={16} />
            </Button>

            <span className="text-sm text-muted-foreground min-w-[60px] text-center">{Math.round(zoom * 100)}%</span>

            <Button variant="ghost" size="sm" onClick={handleZoomIn} disabled={zoom >= 3} title="Aumentar zoom">
              <ZoomIn size={16} />
            </Button>

            <Button variant="ghost" size="sm" onClick={handleRotate} title="Rotacionar">
              <RotateCw size={16} />
            </Button>

            <Button variant="ghost" size="sm" onClick={handleDownload} title="Baixar imagem">
              <Download size={16} />
            </Button>

            <Button variant="ghost" size="sm" onClick={onClose} title="Fechar (ESC)">
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Image Container */}
        <div className="relative overflow-auto max-h-[80vh] bg-muted/10">
          <div className="flex items-center justify-center min-h-[400px] p-4">
            {/* Usando img HTML nativo em vez do Next.js Image component */}
            <img
              src={image.preview || image.base64}
              alt={image.fileName}
              className="max-w-none transition-transform duration-200 cursor-grab active:cursor-grabbing select-none"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                maxHeight: zoom === 1 ? "70vh" : "none",
                maxWidth: zoom === 1 ? "90vw" : "none",
              }}
              onClick={resetTransforms}
              title="Clique para resetar zoom e rotação"
              draggable={false}
              onError={(e) => {
                console.error("Erro ao carregar imagem:", e)
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/50 bg-muted/30 text-center">
          <p className="text-xs text-muted-foreground">
            Use os controles acima para zoom e rotação • Clique na imagem para resetar • ESC para fechar
          </p>
        </div>
      </div>
    </div>
  )
}
