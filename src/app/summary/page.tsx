'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Edit2,
  CheckCircle,
  MapPin,
  Home,
  Calendar,
  Wallet,
  FileText,
  Sparkles,
  Shield,
  Lock,
  CreditCard
} from 'lucide-react'
import { motion } from 'framer-motion'
import {
  type ConversationContext,
  generateLeadSummary,
  calculateQualityScore,
  generateAITags
} from '@/lib/ai-service'
import { PROJECT_TYPES, BUDGET_RANGES, URGENCY_OPTIONS, PROPERTY_TYPES, formatCurrency } from '@/lib/utils'

export default function SummaryPage() {
  const router = useRouter()
  const [context, setContext] = useState<ConversationContext | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editedContext, setEditedContext] = useState<ConversationContext | null>(null)

  useEffect(() => {
    const storedContext = sessionStorage.getItem('leadContext')
    if (storedContext) {
      const parsed = JSON.parse(storedContext)
      setContext(parsed)
      setEditedContext(parsed)
    } else {
      router.push('/conversation')
    }
  }, [router])

  if (!context) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  const projectType = PROJECT_TYPES.find(t => t.value === context.projectType)
  const budget = BUDGET_RANGES.find(b => b.value === context.budget)
  const urgency = URGENCY_OPTIONS.find(u => u.value === context.urgency)
  const propertyType = PROPERTY_TYPES.find(p => p.value === context.propertyType)
  const qualityScore = calculateQualityScore(context)
  const tags = generateAITags(context)
  const summary = generateLeadSummary(context)
  const paymentAmount = 200 // 2 euros in cents

  const handleConfirm = () => {
    if (editedContext) {
      sessionStorage.setItem('leadContext', JSON.stringify(editedContext))
    }
    router.push('/payment')
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSaveEdit = () => {
    setContext(editedContext)
    setIsEditing(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/conversation')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Modifier</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">Recapitulatif</span>
          </div>

          <div className="w-20" />
        </div>
      </header>

      <main className="pt-24 pb-32 px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Quality Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Score de qualite</h2>
                    <p className="text-violet-100 text-sm">Votre projet est bien defini</p>
                  </div>
                  <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-3xl font-bold">{qualityScore}</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <Badge key={index} variant="primary" className="bg-white/20 text-white border-0">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Project Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-violet-600" />
                  Resume du projet
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={handleEdit}>
                  <Edit2 className="w-4 h-4 mr-2" />
                  Modifier
                </Button>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-gray-50 rounded-xl text-gray-700 leading-relaxed">
                  {summary}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Details du projet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Project Type */}
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xl">{projectType?.icon || '🏠'}</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Type de travaux</p>
                      <p className="font-medium text-gray-900">{projectType?.label || context.projectType}</p>
                    </div>
                  </div>

                  {/* Property Type */}
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Home className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Type de bien</p>
                      <p className="font-medium text-gray-900">
                        {propertyType?.label || context.propertyType} - {context.propertySize}m2
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Localisation</p>
                      <p className="font-medium text-gray-900">
                        {context.location?.city || ''} {context.location?.postalCode || ''}
                      </p>
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <Wallet className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Budget estime</p>
                      <p className="font-medium text-gray-900">{budget?.label || context.budget}</p>
                    </div>
                  </div>

                  {/* Urgency */}
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl sm:col-span-2">
                    <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Delai souhaite</p>
                      <p className="font-medium text-gray-900">{urgency?.label || context.urgency}</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-2">Description detaillee</p>
                  <p className="text-gray-700">{context.description}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Payment Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-violet-200">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                    <CreditCard className="w-6 h-6 text-violet-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Frais de validation : {formatCurrency(paymentAmount)}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Ce micro-paiement filtre les demandes non serieuses et garantit
                      aux professionnels des contacts qualifies.
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Shield className="w-4 h-4 text-emerald-500" />
                        Paiement securise
                      </div>
                      <div className="flex items-center gap-1">
                        <Lock className="w-4 h-4 text-blue-500" />
                        Donnees protegees
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="w-4 h-4 text-violet-500" />
                        Remboursable si non contacte
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total a payer</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(paymentAmount)}</p>
          </div>
          <Button size="lg" onClick={handleConfirm} className="px-8">
            <Lock className="w-4 h-4 mr-2" />
            Valider et payer
          </Button>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold">Modifier les informations</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description du projet
                </label>
                <textarea
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  rows={4}
                  value={editedContext?.description || ''}
                  onChange={(e) => setEditedContext(prev => prev ? {...prev, description: e.target.value} : null)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ville
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500"
                    value={editedContext?.location?.city || ''}
                    onChange={(e) => setEditedContext(prev => prev ? {
                      ...prev,
                      location: { ...prev.location, city: e.target.value }
                    } : null)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Code postal
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500"
                    value={editedContext?.location?.postalCode || ''}
                    onChange={(e) => setEditedContext(prev => prev ? {
                      ...prev,
                      location: { ...prev.location, postalCode: e.target.value }
                    } : null)}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setIsEditing(false)}>
                Annuler
              </Button>
              <Button onClick={handleSaveEdit}>
                Sauvegarder
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
