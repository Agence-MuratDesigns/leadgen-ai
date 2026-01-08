import { PROJECT_TYPES, BUDGET_RANGES, URGENCY_OPTIONS, PROPERTY_TYPES } from './utils'

export interface ConversationContext {
  projectType?: string
  description?: string
  budget?: string
  urgency?: string
  propertyType?: string
  propertySize?: number
  location?: {
    city?: string
    postalCode?: string
  }
  additionalInfo?: string[]
  currentStep: number
  isComplete: boolean
}

export interface AIResponse {
  message: string
  context: ConversationContext
  suggestedActions?: string[]
  isComplete: boolean
}

const CONVERSATION_STEPS = [
  {
    step: 1,
    key: 'projectType',
    question: "Bonjour ! Je suis là pour vous aider à décrire votre projet. Quel type de travaux envisagez-vous ?",
    options: PROJECT_TYPES.map(t => t.label),
    validate: (value: string) => PROJECT_TYPES.some(t => t.label.toLowerCase().includes(value.toLowerCase()) || t.value.toLowerCase() === value.toLowerCase()),
    extract: (value: string) => {
      const found = PROJECT_TYPES.find(t =>
        t.label.toLowerCase().includes(value.toLowerCase()) ||
        t.value.toLowerCase() === value.toLowerCase()
      )
      return found?.value || 'AUTRE'
    }
  },
  {
    step: 2,
    key: 'description',
    question: "Parfait ! Pouvez-vous me décrire plus en détail ce que vous souhaitez faire ? N'hésitez pas à être précis.",
    validate: (value: string) => value.length >= 20,
    extract: (value: string) => value.trim()
  },
  {
    step: 3,
    key: 'propertyType',
    question: "C'est noté. S'agit-il d'une maison, d'un appartement ou d'un local commercial ?",
    options: PROPERTY_TYPES.map(t => t.label),
    validate: (value: string) => PROPERTY_TYPES.some(t => t.label.toLowerCase().includes(value.toLowerCase())),
    extract: (value: string) => {
      const found = PROPERTY_TYPES.find(t => t.label.toLowerCase().includes(value.toLowerCase()))
      return found?.value || 'HOUSE'
    }
  },
  {
    step: 4,
    key: 'propertySize',
    question: "Quelle est la superficie approximative en m² ?",
    validate: (value: string) => {
      const num = parseInt(value.replace(/\D/g, ''))
      return !isNaN(num) && num > 0 && num < 10000
    },
    extract: (value: string) => parseInt(value.replace(/\D/g, ''))
  },
  {
    step: 5,
    key: 'location',
    question: "Dans quelle ville ou code postal se situe le bien ?",
    validate: (value: string) => value.length >= 2,
    extract: (value: string) => {
      const postalMatch = value.match(/\d{5}/)
      return {
        city: value.replace(/\d{5}/g, '').trim(),
        postalCode: postalMatch?.[0] || undefined
      }
    }
  },
  {
    step: 6,
    key: 'budget',
    question: "Avez-vous une idée de votre budget pour ces travaux ?",
    options: BUDGET_RANGES.map(b => b.label),
    validate: () => true,
    extract: (value: string) => {
      const found = BUDGET_RANGES.find(b => b.label.toLowerCase().includes(value.toLowerCase()))
      return found?.value || 'MEDIUM'
    }
  },
  {
    step: 7,
    key: 'urgency',
    question: "Quand souhaitez-vous réaliser ces travaux ?",
    options: URGENCY_OPTIONS.map(u => u.label),
    validate: () => true,
    extract: (value: string) => {
      const found = URGENCY_OPTIONS.find(u => u.label.toLowerCase().includes(value.toLowerCase()))
      return found?.value || 'FLEXIBLE'
    }
  }
]

export function processUserMessage(
  userMessage: string,
  currentContext: ConversationContext
): AIResponse {
  const currentStep = CONVERSATION_STEPS[currentContext.currentStep - 1]

  if (!currentStep) {
    return {
      message: "Merci pour toutes ces informations ! Votre projet est maintenant bien défini. Vous pouvez consulter le récapitulatif et valider votre demande.",
      context: { ...currentContext, isComplete: true },
      isComplete: true
    }
  }

  const extractedValue = currentStep.extract(userMessage)
  const updatedContext = {
    ...currentContext,
    [currentStep.key]: extractedValue,
    currentStep: currentContext.currentStep + 1
  }

  const nextStep = CONVERSATION_STEPS[updatedContext.currentStep - 1]

  if (!nextStep) {
    return {
      message: generateSummaryMessage(updatedContext),
      context: { ...updatedContext, isComplete: true },
      isComplete: true
    }
  }

  let response = getAcknowledgment(currentStep.key, extractedValue)
  response += ' ' + nextStep.question

  return {
    message: response,
    context: updatedContext,
    suggestedActions: nextStep.options,
    isComplete: false
  }
}

function getAcknowledgment(key: string, value: unknown): string {
  const acknowledgments: Record<string, (v: unknown) => string> = {
    projectType: (v) => {
      const type = PROJECT_TYPES.find(t => t.value === v)
      return `${type?.icon || '✓'} ${type?.label || v}, excellent choix !`
    },
    description: () => "Merci pour ces détails, c'est très clair.",
    propertyType: (v) => {
      const type = PROPERTY_TYPES.find(t => t.value === v)
      return `Un${type?.value === 'APARTMENT' ? '' : 'e'} ${type?.label?.toLowerCase() || v}, compris.`
    },
    propertySize: (v) => `${v}m², c'est noté.`,
    location: (v) => {
      const loc = v as { city?: string; postalCode?: string }
      return `Localisation : ${loc.city || ''} ${loc.postalCode || ''}, parfait.`
    },
    budget: (v) => {
      const budget = BUDGET_RANGES.find(b => b.value === v)
      return `Budget ${budget?.label?.toLowerCase() || v}, bien reçu.`
    },
    urgency: (v) => {
      const urgency = URGENCY_OPTIONS.find(u => u.value === v)
      return `Délai ${urgency?.label?.toLowerCase() || v}, compris.`
    }
  }

  return acknowledgments[key]?.(value) || '✓ Bien noté.'
}

function generateSummaryMessage(context: ConversationContext): string {
  const projectType = PROJECT_TYPES.find(t => t.value === context.projectType)
  const budget = BUDGET_RANGES.find(b => b.value === context.budget)
  const urgency = URGENCY_OPTIONS.find(u => u.value === context.urgency)
  const propertyType = PROPERTY_TYPES.find(p => p.value === context.propertyType)

  return `Parfait, j'ai bien compris votre projet !

📋 **Récapitulatif :**
- **Type de travaux** : ${projectType?.label || context.projectType}
- **Description** : ${context.description}
- **Bien** : ${propertyType?.label || context.propertyType} de ${context.propertySize}m²
- **Localisation** : ${context.location?.city || ''} ${context.location?.postalCode || ''}
- **Budget** : ${budget?.label || context.budget}
- **Délai** : ${urgency?.label || context.urgency}

Vous pouvez maintenant valider ces informations pour être mis en relation avec des professionnels qualifiés.`
}

export function getInitialMessage(): AIResponse {
  const firstStep = CONVERSATION_STEPS[0]
  return {
    message: firstStep.question,
    context: {
      currentStep: 1,
      isComplete: false
    },
    suggestedActions: firstStep.options,
    isComplete: false
  }
}

export function generateLeadSummary(context: ConversationContext): string {
  const projectType = PROJECT_TYPES.find(t => t.value === context.projectType)
  const propertyType = PROPERTY_TYPES.find(p => p.value === context.propertyType)

  return `Projet de ${projectType?.label?.toLowerCase() || 'travaux'} pour ${propertyType?.label?.toLowerCase() || 'bien'} de ${context.propertySize || '?'}m² à ${context.location?.city || context.location?.postalCode || 'localisation non précisée'}. ${context.description}`
}

export function calculateQualityScore(context: ConversationContext): number {
  let score = 0

  if (context.projectType) score += 15
  if (context.description && context.description.length > 50) score += 20
  if (context.description && context.description.length > 100) score += 10
  if (context.propertyType) score += 10
  if (context.propertySize) score += 10
  if (context.location?.city || context.location?.postalCode) score += 15
  if (context.budget) score += 10
  if (context.urgency) score += 10

  return Math.min(score, 100)
}

export function generateAITags(context: ConversationContext): string[] {
  const tags: string[] = []

  if (context.projectType) {
    const type = PROJECT_TYPES.find(t => t.value === context.projectType)
    if (type) tags.push(type.label)
  }

  if (context.urgency === 'URGENT') tags.push('Urgent')
  if (context.budget === 'PREMIUM') tags.push('Gros budget')
  if (context.propertySize && context.propertySize > 150) tags.push('Grande surface')

  return tags
}
