'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  CheckCircle,
  Clock,
  Phone,
  Mail,
  FileText,
  ArrowRight,
  Sparkles,
  Users,
  Calendar
} from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function SuccessPage() {
  const router = useRouter()
  const [leadId, setLeadId] = useState<string | null>(null)

  useEffect(() => {
    const storedLeadId = sessionStorage.getItem('leadId')
    if (storedLeadId) {
      setLeadId(storedLeadId)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <main className="pt-12 pb-24 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Success Animation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle className="w-12 h-12 text-emerald-600" />
            </motion.div>

            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Demande enregistree !
            </h1>
            <p className="text-lg text-gray-600">
              Votre projet a ete transmis a notre reseau de professionnels
            </p>

            {leadId && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-600 text-sm">
                <FileText className="w-4 h-4" />
                Reference : {leadId.slice(0, 8).toUpperCase()}
              </div>
            )}
          </motion.div>

          {/* What happens next */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="mb-6">
              <CardContent className="pt-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-violet-600" />
                  Prochaines etapes
                </h2>

                <div className="space-y-6">
                  {[
                    {
                      step: 1,
                      icon: Sparkles,
                      title: 'Qualification en cours',
                      description: 'Notre IA analyse votre projet et le qualifie pour les professionnels',
                      status: 'En cours',
                      statusColor: 'text-amber-600 bg-amber-100'
                    },
                    {
                      step: 2,
                      icon: Users,
                      title: 'Selection des professionnels',
                      description: 'Nous identifions les meilleurs artisans pour votre projet',
                      status: 'A venir',
                      statusColor: 'text-gray-500 bg-gray-100'
                    },
                    {
                      step: 3,
                      icon: Phone,
                      title: 'Prise de contact',
                      description: 'Vous serez contacte sous 24h par 2-3 professionnels',
                      status: 'A venir',
                      statusColor: 'text-gray-500 bg-gray-100'
                    }
                  ].map((item, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          item.step === 1 ? 'bg-violet-100' : 'bg-gray-100'
                        }`}>
                          <item.icon className={`w-5 h-5 ${
                            item.step === 1 ? 'text-violet-600' : 'text-gray-400'
                          }`} />
                        </div>
                        {index < 2 && (
                          <div className="w-0.5 h-12 bg-gray-200 my-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-medium text-gray-900">{item.title}</h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${item.statusColor}`}>
                            {item.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="mb-6 border-violet-200 bg-violet-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Confirmation envoyee
                    </h3>
                    <p className="text-sm text-gray-600">
                      Un email de confirmation vous a ete envoye avec le recapitulatif
                      de votre demande et les informations de suivi.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Create Account CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Suivez votre demande
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Creez un compte pour suivre l&apos;avancement de votre demande
                      et communiquer avec les professionnels.
                    </p>
                    <Link href="/register">
                      <Button size="sm">
                        Creer mon espace
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full">
                Retour a l&apos;accueil
              </Button>
            </Link>
            <Link href="/conversation" className="flex-1">
              <Button variant="secondary" className="w-full">
                Nouvelle demande
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
