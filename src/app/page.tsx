'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import {
  Mic,
  MessageSquare,
  Shield,
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Users,
  Star,
  Zap
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen gradient-hero">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">LeadGen</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 transition-colors">
                Comment ca marche
              </a>
              <a href="#trust" className="text-gray-600 hover:text-gray-900 transition-colors">
                Confiance
              </a>
              <Link href="/login">
                <Button variant="outline" size="sm">Connexion</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 text-violet-700 text-sm font-medium mb-8 animate-fade-in">
            <Zap className="w-4 h-4" />
            Mise en relation en moins de 24h
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 animate-slide-up">
            Decrivez votre projet,
            <br />
            <span className="gradient-text">on soccupe du reste.</span>
          </h1>

          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Expliquez simplement vos travaux en 30 secondes, par texte ou par voix.
            Notre IA qualifie votre demande et vous met en relation avec les meilleurs professionnels.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <Link href="/conversation">
              <Button size="xl" className="group">
                <Mic className="w-5 h-5" />
                Decrire mon projet
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/conversation?mode=text">
              <Button variant="outline" size="lg">
                <MessageSquare className="w-5 h-5" />
                Preferer ecrire
              </Button>
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-gray-500 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              Professionnels verifies
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-violet-500" />
              Reponse sous 24h
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-500" />
              Sans engagement
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Comment ca marche ?
            </h2>
            <p className="text-lg text-gray-600">
              Un processus simple en 3 etapes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: MessageSquare,
                title: 'Decrivez votre projet',
                description: 'Parlez ou ecrivez librement. Notre IA comprend vos besoins et pose les bonnes questions.',
                color: 'violet'
              },
              {
                step: '02',
                icon: Sparkles,
                title: 'Validation du projet',
                description: 'Verifiez le resume genere et validez avec un micro-paiement de 2 euros (filtre anti-spam).',
                color: 'indigo'
              },
              {
                step: '03',
                icon: Users,
                title: 'Mise en relation',
                description: 'Des professionnels qualifies vous contactent sous 24h pour etablir des devis.',
                color: 'emerald'
              }
            ].map((item, index) => (
              <Card
                key={index}
                className="relative p-8 text-center group hover:scale-105 transition-transform duration-300"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                  {item.step}
                </div>
                <div className={`w-16 h-16 rounded-2xl bg-${item.color}-100 flex items-center justify-center mx-auto mb-6 mt-4`}>
                  <item.icon className={`w-8 h-8 text-${item.color}-600`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="trust" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Pourquoi les professionnels nous font confiance ?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Nous ne vendons pas des leads, nous vendons de la fiabilite.
                Chaque demande est qualifiee par notre IA et validee par un micro-paiement.
              </p>

              <div className="space-y-4">
                {[
                  'Leads qualifies et contexualises',
                  'Aucun doublon, chaque demande est unique',
                  'Taux de conversion superieur a la moyenne',
                  'Remboursement si SLA non respecte'
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '24h', label: 'Delai de mise en relation' },
                { value: '95%', label: 'Taux de satisfaction' },
                { value: '2500+', label: 'Projets qualifies' },
                { value: '350+', label: 'Professionnels partenaires' }
              ].map((stat, index) => (
                <Card key={index} className="p-6 text-center gradient-card">
                  <div className="text-3xl font-bold gradient-text mb-2">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Ils nous font confiance
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "Enfin une solution ou les demandes sont serieuses. Le taux de transformation a double depuis quon travaille avec LeadGen.",
                author: "Pierre M.",
                role: "Artisan menuisier",
                rating: 5
              },
              {
                quote: "Jai decrit mon projet en 2 minutes et jái ete rappele le lendemain par 3 professionnels. Tres efficace.",
                author: "Sophie L.",
                role: "Proprietaire",
                rating: 5
              },
              {
                quote: "Le micro-paiement filtre vraiment les demandes non serieuses. On ne perd plus de temps.",
                author: "Marc D.",
                role: "Entreprise renovation",
                rating: 5
              }
            ].map((testimonial, index) => (
              <Card key={index} className="p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">&quot;{testimonial.quote}&quot;</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.author}</div>
                  <div className="text-sm text-gray-500">{testimonial.role}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="p-12 bg-gradient-to-br from-violet-600 to-indigo-600 border-0">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Pret a demarrer votre projet ?
            </h2>
            <p className="text-violet-100 text-lg mb-8">
              Decrivez votre projet en 30 secondes et recevez des devis sous 24h.
            </p>
            <Link href="/conversation">
              <Button size="xl" variant="secondary" className="bg-white text-violet-600 hover:bg-violet-50">
                Commencer maintenant
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">LeadGen</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <a href="#" className="hover:text-gray-900 transition-colors">Mentions legales</a>
              <a href="#" className="hover:text-gray-900 transition-colors">CGU</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Confidentialite</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Contact</a>
            </div>
            <div className="text-sm text-gray-500">
              © 2024 LeadGen. Tous droits reserves.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
