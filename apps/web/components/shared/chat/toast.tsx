"use client"
import React, { useEffect } from "react"
import { Check, X } from "lucide-react"
import type { Toast } from "./types"

interface ToastProps {
  toast: Toast
  onRemove: (id: string) => void
}

export const ToastComponent: React.FC<ToastProps> = React.memo(({ toast, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id)
    }, 3000)

    return () => clearTimeout(timer)
  }, [toast.id, onRemove])

  return (
    <div className="animate-in slide-in-from-right-5 duration-300">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border backdrop-blur-sm ${
          toast.type === "success"
            ? "bg-green-50/90 border-green-200 text-green-800 dark:bg-green-950/50 dark:border-green-800 dark:text-green-400"
            : toast.type === "error"
              ? "bg-red-50/90 border-red-200 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-400"
              : "bg-blue-50/90 border-blue-200 text-blue-800 dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-400"
        }`}
      >
        {toast.type === "success" && <Check size={16} />}
        {toast.type === "error" && <X size={16} />}
        <span className="text-sm font-medium">{toast.message}</span>
        <button onClick={() => onRemove(toast.id)} className="ml-2 p-1 hover:bg-black/10 rounded transition-colors">
          <X size={12} />
        </button>
      </div>
    </div>
  )
})

ToastComponent.displayName = "ToastComponent"
