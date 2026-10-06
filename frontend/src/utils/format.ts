const nf = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 })

export const formatPrice = (amount: number): string => nf.format(amount)

/** Minuscules sans accents, pour la recherche. */
export const normalizeText = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
