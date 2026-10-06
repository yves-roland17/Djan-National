import { computed, ref } from 'vue'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferred = ref<BeforeInstallPromptEvent | null>(null)

/** À appeler une seule fois au démarrage pour ne pas rater l'évènement. */
export function initPwaInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred.value = e as BeforeInstallPromptEvent
  })
  window.addEventListener('appinstalled', () => (deferred.value = null))
}

export function usePwaInstall() {
  const canInstall = computed(() => deferred.value !== null)
  async function install() {
    const evt = deferred.value
    if (!evt) return
    await evt.prompt()
    await evt.userChoice
    deferred.value = null
  }
  return { canInstall, install }
}
