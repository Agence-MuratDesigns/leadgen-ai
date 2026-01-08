import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amountInCents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amountInCents / 100)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatRelativeTime(date: Date | string): string {
  const now = new Date()
  const target = new Date(date)
  const diffInSeconds = Math.floor((now.getTime() - target.getTime()) / 1000)

  if (diffInSeconds < 60) return "À l'instant"
  if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`
  if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)}h`
  if (diffInSeconds < 604800) return `Il y a ${Math.floor(diffInSeconds / 86400)} jours`

  return formatDate(date)
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export const PROJECT_TYPES = [
  { value: 'RENOVATION', label: 'Rénovation globale', icon: '🏠' },
  { value: 'ISOLATION', label: 'Isolation', icon: '🧱' },
  { value: 'CHAUFFAGE', label: 'Chauffage', icon: '🔥' },
  { value: 'MENUISERIE', label: 'Menuiserie / Fenêtres', icon: '🪟' },
  { value: 'TOITURE', label: 'Toiture', icon: '🏗️' },
  { value: 'SALLE_DE_BAIN', label: 'Salle de bain', icon: '🚿' },
  { value: 'CUISINE', label: 'Cuisine', icon: '🍳' },
  { value: 'ELECTRICITE', label: 'Électricité', icon: '⚡' },
  { value: 'PLOMBERIE', label: 'Plomberie', icon: '🔧' },
  { value: 'AUTRE', label: 'Autre', icon: '📝' },
] as const

export const BUDGET_RANGES = [
  { value: 'LOW', label: 'Moins de 5 000€', range: [0, 5000] },
  { value: 'MEDIUM', label: '5 000€ - 15 000€', range: [5000, 15000] },
  { value: 'HIGH', label: '15 000€ - 50 000€', range: [15000, 50000] },
  { value: 'PREMIUM', label: 'Plus de 50 000€', range: [50000, Infinity] },
] as const

export const URGENCY_OPTIONS = [
  { value: 'URGENT', label: 'Urgent (< 1 mois)', color: 'red' },
  { value: 'SOON', label: 'Bientôt (1-3 mois)', color: 'orange' },
  { value: 'FLEXIBLE', label: 'Flexible (3+ mois)', color: 'green' },
] as const

export const PROPERTY_TYPES = [
  { value: 'HOUSE', label: 'Maison' },
  { value: 'APARTMENT', label: 'Appartement' },
  { value: 'COMMERCIAL', label: 'Local commercial' },
] as const

export const LEAD_STATUS = {
  DRAFT: { label: 'Brouillon', color: 'gray' },
  PENDING_PAYMENT: { label: 'En attente de paiement', color: 'yellow' },
  PAID: { label: 'Payé', color: 'blue' },
  QUALIFIED: { label: 'Qualifié', color: 'indigo' },
  ASSIGNED: { label: 'Assigné', color: 'purple' },
  CONTACTED: { label: 'Contacté', color: 'cyan' },
  CONVERTED: { label: 'Converti', color: 'green' },
  CLOSED: { label: 'Clôturé', color: 'gray' },
  REFUNDED: { label: 'Remboursé', color: 'red' },
} as const

export const DEPARTMENTS = [
  { code: '75', name: 'Paris' },
  { code: '77', name: 'Seine-et-Marne' },
  { code: '78', name: 'Yvelines' },
  { code: '91', name: 'Essonne' },
  { code: '92', name: 'Hauts-de-Seine' },
  { code: '93', name: 'Seine-Saint-Denis' },
  { code: '94', name: 'Val-de-Marne' },
  { code: '95', name: "Val-d'Oise" },
  { code: '69', name: 'Rhône' },
  { code: '13', name: 'Bouches-du-Rhône' },
  { code: '31', name: 'Haute-Garonne' },
  { code: '33', name: 'Gironde' },
  { code: '59', name: 'Nord' },
  { code: '44', name: 'Loire-Atlantique' },
  { code: '67', name: 'Bas-Rhin' },
  { code: '06', name: 'Alpes-Maritimes' },
] as const
