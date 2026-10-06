import { ref } from 'vue'

export interface Toast {
  id: number
  message: string
  type: 'success' | 'info' | 'error'
}

const toasts = ref<Toast[]>([])
let nextId = 0

export function useToast() {
  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }
  function push(message: string, type: Toast['type'] = 'success', duration = 2800) {
    const id = ++nextId
    toasts.value.push({ id, message, type })
    window.setTimeout(() => dismiss(id), duration)
  }
  return { toasts, push, dismiss }
}
