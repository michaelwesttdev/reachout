"use client"

import { toast } from "sonner"

type ToastVariant = "success" | "error" | "info" | "warning"

interface ToastOptions {
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  duration?: number
  variant?: ToastVariant
}

export function useToast() {
  function showToast({
    title,
    description,
    action,
    duration = 4000,
    variant = "info",
  }: ToastOptions) {
    switch (variant) {
      case "success":
        toast.success(title, { description, duration, action })
        break
      case "error":
        toast.error(title, { description, duration, action })
        break
      case "warning":
        toast.warning(title, { description, duration, action })
        break
      default:
        toast(title, { description, duration, action })
    }
  }

  return { showToast }
}
