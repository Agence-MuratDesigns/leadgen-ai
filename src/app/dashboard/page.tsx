'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Sparkles,
  FileText,
  Clock,
  CheckCircle,
  Phone,
  Users,
  LogOut,
  Plus,
  ChevronRight,
  Loader2
} from 'lucide-react'
import { motion } from 'framer-motion'
import { formatRelativeTime, LEAD_STATUS, PROJECT_TYPES } from '@/lib/utils'

interface Lead {
  id: string
  projectType: string
  description: string
  status: string
  createdAt: string
  qualityScore: number
}

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current user
        const userResponse = await fetch('/api/auth/me')
        const userData = await userResponse.json()

        if (!userData.user) {
          router.push('/login')
          return
        }

        setUser(userData.user)

        // Get user leads
        const leadsResponse = await fetch('/api/leads')
        const leadsData = await leadsResponse.json()
        setLeads(leadsData.leads || [])
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
      </div>
    )
  }

  const stats = {
    total: leads.length,
    pending: leads.filter(l => ['DRAFT', 'PENDING_PAYMENT', 'PAID', 'QUALIFIED'].includes(l.status)).length,
    contacted: leads.filter(l => l.status === 'CONTACTED').length,
    converted: leads.filter(l => l.status === 'CONVERTED').length,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">LeadGen</h1>
                <p className="text-sm text-gray-500">Espace client</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user?.firstName} {user?.lastName}
              </span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Deconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-900">
            Bonjour, {user?.firstName} !
          </h2>
          <p className="text-gray-600 mt-1">
            Suivez vos demandes de devis et gerez vos projets
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: 'Total demandes', value: stats.total, icon: FileText, color: 'violet' },
            { label: 'En cours', value: stats.pending, icon: Clock, color: 'amber' },
            { label: 'Contactes', value: stats.contacted, icon: Phone, color: 'blue' },
            { label: 'Convertis', value: stats.converted, icon: CheckCircle, color: 'emerald' },
          ].map((stat, index) => (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-${stat.color}-100 flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Quick Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Link href="/conversation">
            <Card className="bg-gradient-to-r from-violet-600 to-indigo-600 border-0 text-white hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                      <Plus className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Nouvelle demande</h3>
                      <p className="text-violet-100">Decrivez votre projet en 30 secondes</p>
                    </div>
                  </div>
                  <ChevronRight className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Leads List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-violet-600" />
                Mes demandes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leads.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-2">Aucune demande</h3>
                  <p className="text-gray-500 mb-4">
                    Commencez par decrire votre premier projet
                  </p>
                  <Link href="/conversation">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Nouvelle demande
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {leads.map((lead) => {
                    const projectType = PROJECT_TYPES.find(t => t.value === lead.projectType)
                    const status = LEAD_STATUS[lead.status as keyof typeof LEAD_STATUS]

                    return (
                      <Link key={lead.id} href={`/dashboard/leads/${lead.id}`}>
                        <div className="py-4 flex items-center justify-between hover:bg-gray-50 -mx-6 px-6 transition-colors cursor-pointer">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xl">{projectType?.icon || '📋'}</span>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {projectType?.label || lead.projectType}
                              </h4>
                              <p className="text-sm text-gray-500 line-clamp-1">
                                {lead.description}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {formatRelativeTime(lead.createdAt)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge
                              variant={
                                status?.color === 'green' ? 'success' :
                                status?.color === 'yellow' ? 'warning' :
                                status?.color === 'red' ? 'danger' :
                                status?.color === 'blue' ? 'info' :
                                'default'
                              }
                            >
                              {status?.label || lead.status}
                            </Badge>
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
