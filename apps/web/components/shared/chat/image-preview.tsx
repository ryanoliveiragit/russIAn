"use client"
import React from "react"
import { X } from "lucide-react"
import type { ImageAttachment } from "./types"
import { formatFileSize } from "./utils"

interface ImagePreviewProps {
  image: ImageAttachment
  onRemove?: () => void
  onClick?: () => void
  size?: "small" | "medium" | "large"
  showRemove?: boolean
  fullWidth?: boolean
}

export const ImagePreview: React.FC<ImagePreviewProps> = React.memo(
  ({ image, onRemove, onClick, size = "medium", showRemove = false, fullWidth = false }) => {
    const sizeClasses = {
      small: "w-20 h-20",
      medium: "w-64 h-64",
      large: "w-96 h-96",
    }

    return (
      <div className="relative group">
        <div
          className={`${sizeClasses[size]} ${fullWidth ? "w-full" : ""} relative overflow-hidden rounded-lg border border-border/50 bg-muted/30 shadow-sm ${
            onClick ? "cursor-pointer hover:shadow-lg transition-all duration-200" : ""
          }`}
          onClick={onClick}
        >
          <img
            src={image.preview || image.base64}
            alt={image.fileName}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />

          {onClick && (
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 dark:bg-black/90 rounded-full p-2">
                <span className="text-xs font-medium">Clique para ampliar</span>
              </div>
            </div>
          )}

          {showRemove && onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRemove()
              }}
              className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600 z-10"
              title="Remover imagem"
            >
              <X size={12} />
            </button>
          )}
        </div>
        <div className="mt-1 text-xs text-muted-foreground text-center">
          <div className="truncate max-w-full" title={image.fileName}>
            {image.fileName}
          </div>
          <div className="text-muted-foreground/60">{formatFileSize(image.size)}</div>
        </div>
      </div>
    )
  },
)

ImagePreview.displayName = "ImagePreview"
