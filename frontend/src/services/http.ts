import axios from 'axios'

export const http = axios.create({
  baseURL: (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, ''),
  timeout: 15000,
})

/** Accepte un tableau brut ou une réponse enveloppée `{ data: [...] }`. */
export function unwrapList<T>(payload: T[] | { data: T[] }): T[] {
  return Array.isArray(payload) ? payload : payload.data
}

export function isNotFound(err: unknown): boolean {
  return axios.isAxiosError(err) && err.response?.status === 404
}

/** Message lisible pour l'utilisateur (§18 : stock insuffisant, validation, serveur...). */
export function getErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) return 'Une erreur inattendue est survenue. Réessayez.'
  if (!err.response) return 'Connexion impossible. Vérifiez votre connexion internet et réessayez.'

  const { status, data } = err.response
  const raw = (data as { message?: string | string[] } | undefined)?.message
  const serverMessage = Array.isArray(raw) ? raw.join(' ') : raw

  if (status === 400 || status === 409 || status === 422) {
    return serverMessage ?? 'Votre commande n\'a pas pu être validée. Vérifiez les informations saisies.'
  }
  if (status === 404) return serverMessage ?? 'Ce produit n\'est plus disponible.'
  if (status >= 500) return 'Le serveur rencontre un problème. Réessayez dans quelques instants.'
  return serverMessage ?? 'Une erreur est survenue. Réessayez.'
}
