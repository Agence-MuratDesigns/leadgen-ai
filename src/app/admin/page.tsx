'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Sparkles,
  FileText,
  Users,
  DollarSign,
  TrendingUp,
  LogOut,
  Search,
  Filter,
  ChevronRight,
  Eye,
  UserCheck,
  RefreshCcw,
  Loader2,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'
import { motion } from 'framer-motion'
import { formatCurrency, formatRelativeTime, LEAD_STATUS, PROJECT_TYPES } from '@/lib/utils'

interface Lead {
  id: string
  projectType: string
  description: string
  summary: string | null
  city: string | null
  postalCode: string | null
  status: string
  qualityScore: number
  paymentStatus: string
  paymentAmount: number
  createdAt: string
  paidAt: string | null
  user?: {
    firstName: string
    lastName: string
    email: string
    phone: string | null
  }
}

interface Stats {
  totalLeads: number
  paidLeads: number
  convertedLeads: number
  revenue: number
  conversionRate: number
}

export default function AdminDashboard() {
  const router = useRouter()
  const [leads, setLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState<Stats>({
    totalLeads: 0,
    paidLeads: 0,
    convertedLeads: 0,
    revenue: 0,
    conversionRate: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Check auth and role
        const userResponse = await fetch('/api/auth/me')
        const userData = await userResponse.json()

        if (!userData.user || userData.user.role !== 'ADMIN') {
          router.push('/login')
          return
        }

        // Get all leads
        const leadsResponse = await fetch('/api/admin/leads')
        const leadsData = await leadsResponse.json()

        if (leadsData.leads) {
          setLeads(leadsData.leads)

          // Calculate stats
          const totalLeads = leadsData.leads.length
          const paidLeads = leadsData.leads.filter((l: Lead) => l.paymentStatus === 'PAID').length
          const convertedLeads = leadsData.leads.filter((l: Lead) => l.status === 'CONVERTED').length
          const revenue = leadsData.leads
            .filter((l: Lead) => l.paymentStatus === 'PAID')
            .reduce((sum: number, l: Lead) => sum + l.paymentAmount, 0)

          setStats({
            totalLeads,
            paidLeads,
            convertedLeads,
            revenue,
            conversionRate: paidLeads > 0 ? (convertedLeads / paidLeads) * 100 : 0
          })
        }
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

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = searchQuery === '' ||
      lead.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.user?.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.user?.lastName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = !statusFilter || lead.status === statusFilter

    return matchesSearch && matchesStatus
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
      </div>
    )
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
                <h1 className="text-lg font-semibold text-gray-900">LeadGen Admin</h1>
                <p className="text-sm text-gray-500">Back-office</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/admin/partners">
                <Button variant="ghost" size="sm">
                  <Users className="w-4 h-4 mr-2" />
                  Partenaires
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Deconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total leads</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalLeads}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Leads payes</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.paidLeads}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Revenus</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(stats.revenue)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Taux conversion</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.conversionRate.toFixed(1)}%</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Rechercher par nom, ville, description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={statusFilter === null ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setStatusFilter(null)}
                  >
                    Tous
                  </Button>
                  <Button
                    variant={statusFilter === 'PAID' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setStatusFilter('PAID')}
                  >
                    <Clock className="w-4 h-4 mr-1" />
                    A traiter
                  </Button>
                  <Button
                    variant={statusFilter === 'ASSIGNED' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setStatusFilter('ASSIGNED')}
                  >
                    <UserCheck className="w-4 h-4 mr-1" />
                    Assignes
                  </Button>
                  <Button
                    variant={statusFilter === 'CONVERTED' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setStatusFilter('CONVERTED')}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Convertis
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Leads Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-violet-600" />
                  Leads ({filteredLeads.length})
                </span>
                <Button variant="ghost" size="sm" onClick={() => window.location.reload()}>
                  <RefreshCcw className="w-4 h-4 mr-2" />
                  Actualiser
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredLeads.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Aucun lead trouve</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                        <th className="pb-3 font-medium">Projet</th>
                        <th className="pb-3 font-medium">Client</th>
                        <th className="pb-3 font-medium">Localisation</th>
                        <th className="pb-3 font-medium">Score</th>
                        <th className="pb-3 font-medium">Statut</th>
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredLeads.map((lead) => {
                        const projectType = PROJECT_TYPES.find(t => t.value === lead.projectType)
                        const status = LEAD_STATUS[lead.status as keyof typeof LEAD_STATUS]

                        return (
                          <tr key={lead.id} className="hover:bg-gray-50">
                            <td className="py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                                  <span>{projectType?.icon || '📋'}</span>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {projectType?.label || lead.projectType}
                                  </p>
                                  <p className="text-sm text-gray-500 line-clamp-1 max-w-xs">
                                    {lead.description}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4">
                              {lead.user ? (
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {lead.user.firstName} {lead.user.lastName}
                                  </p>
                                  <p className="text-sm text-gray-500">{lead.user.email}</p>
                                </div>
                              ) : (
                                <span className="text-gray-400">Anonyme</span>
                              )}
                            </td>
                            <td className="py-4">
                              <p className="text-gray-900">
                                {lead.city || '-'} {lead.postalCode || ''}
                              </p>
                            </td>
                            <td className="py-4">
                              <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${
                                lead.qualityScore >= 80 ? 'bg-emerald-100 text-emerald-700' :
                                lead.qualityScore >= 60 ? 'bg-blue-100 text-blue-700' :
                                lead.qualityScore >= 40 ? 'bg-amber-100 text-amber-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {lead.qualityScore}%
                              </div>
                            </td>
                            <td className="py-4">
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
                            </td>
                            <td className="py-4 text-sm text-gray-500">
                              {formatRelativeTime(lead.createdAt)}
                            </td>
                            <td className="py-4">
                              <Link href={`/admin/leads/${lead.id}`}>
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4 mr-2" />
                                  Voir
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
