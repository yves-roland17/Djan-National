import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { CustomerInfo, PlacedOrder } from '@/types'
import { readStorage, writeStorage } from '@/utils/storage'

const CUSTOMER_KEY = 'djan:customer'
const ORDER_KEY = 'djan:last-order'

export const PHONE_RE = /^\+?[0-9][0-9\s.-]{7,17}$/

export type CustomerErrors = Partial<Record<'fullName' | 'phone' | 'deliveryLocation', string>>

export function validateCustomer(c: CustomerInfo): CustomerErrors {
  const errors: CustomerErrors = {}
  if (c.fullName.trim().length < 3) errors.fullName = 'Indiquez votre nom et prénom.'
  if (!PHONE_RE.test(c.phone.trim())) errors.phone = 'Indiquez un numéro de téléphone valide (ex : +225 0123456789).'
  if (c.deliveryLocation.trim().length < 2) errors.deliveryLocation = 'Indiquez votre lieu de livraison.'
  return errors
}

export const useCheckoutStore = defineStore('checkout', () => {
  // Pas de compte client : on garde juste le formulaire sur l'appareil pour éviter de le ressaisir.
  const customer = reactive<CustomerInfo>({
    fullName: '',
    phone: '',
    deliveryLocation: '',
    deliveryDetails: '',
    comment: '',
    ...readStorage<Partial<CustomerInfo>>(CUSTOMER_KEY, {}),
  })
  const lastOrder = ref<PlacedOrder | null>(readStorage<PlacedOrder | null>(ORDER_KEY, null))

  const isValid = computed(() => Object.keys(validateCustomer(customer)).length === 0)

  function setLastOrder(order: PlacedOrder) {
    lastOrder.value = order
    writeStorage(ORDER_KEY, order)
  }

  watch(customer, (v) => writeStorage(CUSTOMER_KEY, v), { deep: true })

  return { customer, lastOrder, isValid, setLastOrder }
})
