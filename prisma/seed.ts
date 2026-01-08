import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@leadgen.fr' },
    update: {},
    create: {
      email: 'admin@leadgen.fr',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'LeadGen',
      role: 'ADMIN',
    },
  })
  console.log('Created admin user:', admin.email)

  // Create client user
  const clientPassword = await bcrypt.hash('client123', 12)
  const client = await prisma.user.upsert({
    where: { email: 'client@exemple.fr' },
    update: {},
    create: {
      email: 'client@exemple.fr',
      password: clientPassword,
      firstName: 'Jean',
      lastName: 'Dupont',
      phone: '0612345678',
      role: 'CLIENT',
    },
  })
  console.log('Created client user:', client.email)

  // Create partner user and partner profile
  const partnerPassword = await bcrypt.hash('partner123', 12)
  const partnerUser = await prisma.user.upsert({
    where: { email: 'partner@renovation.fr' },
    update: {},
    create: {
      email: 'partner@renovation.fr',
      password: partnerPassword,
      firstName: 'Pierre',
      lastName: 'Martin',
      phone: '0698765432',
      role: 'PARTNER',
    },
  })

  const partner = await prisma.partner.upsert({
    where: { userId: partnerUser.id },
    update: {},
    create: {
      userId: partnerUser.id,
      companyName: 'Renovation Pro',
      siret: '12345678901234',
      contactEmail: 'contact@renovation-pro.fr',
      contactPhone: '0698765432',
      departments: JSON.stringify(['75', '92', '93', '94']),
      serviceTypes: JSON.stringify(['RENOVATION', 'ISOLATION', 'CHAUFFAGE']),
      maxLeadsPerMonth: 50,
      pricePerLead: 1500,
      isActive: true,
    },
  })
  console.log('Created partner:', partner.companyName)

  // Create sample leads
  const leads = [
    {
      userId: client.id,
      projectType: 'RENOVATION',
      description: 'Je souhaite renover completement mon appartement de 80m2 situe a Paris 11eme. Il sagit dun appartement haussmannien qui necessite une remise aux normes electriques, un rafraichissement des peintures et un changement de la cuisine.',
      summary: 'Renovation complete appartement haussmannien 80m2 Paris 11eme',
      city: 'Paris',
      postalCode: '75011',
      department: '75',
      budget: 'HIGH',
      urgency: 'SOON',
      propertyType: 'APARTMENT',
      propertySize: 80,
      qualityScore: 85,
      status: 'PAID',
      paymentStatus: 'PAID',
      paymentAmount: 200,
      paidAt: new Date(),
      aiTags: JSON.stringify(['Renovation', 'Appartement', 'Paris']),
    },
    {
      userId: client.id,
      projectType: 'ISOLATION',
      description: 'Maison de 150m2 construite en 1970, je souhaite isoler les combles et changer les fenetres pour ameliorer le confort thermique et reduire ma facture energetique.',
      summary: 'Isolation combles et changement fenetres maison 150m2',
      city: 'Boulogne',
      postalCode: '92100',
      department: '92',
      budget: 'MEDIUM',
      urgency: 'FLEXIBLE',
      propertyType: 'HOUSE',
      propertySize: 150,
      qualityScore: 78,
      status: 'QUALIFIED',
      paymentStatus: 'PAID',
      paymentAmount: 200,
      paidAt: new Date(Date.now() - 86400000),
      aiTags: JSON.stringify(['Isolation', 'Maison', 'Energie']),
    },
    {
      userId: null,
      projectType: 'CHAUFFAGE',
      description: 'Installation dune pompe a chaleur air-eau pour remplacer ma vieille chaudiere fioul. Maison de 120m2.',
      summary: 'Installation PAC air-eau remplacement chaudiere fioul',
      city: 'Nanterre',
      postalCode: '92000',
      department: '92',
      budget: 'HIGH',
      urgency: 'URGENT',
      propertyType: 'HOUSE',
      propertySize: 120,
      qualityScore: 92,
      status: 'ASSIGNED',
      paymentStatus: 'PAID',
      paymentAmount: 200,
      paidAt: new Date(Date.now() - 172800000),
      assignedTo: partner.id,
      assignedAt: new Date(Date.now() - 86400000),
      aiTags: JSON.stringify(['Chauffage', 'PAC', 'Urgent']),
    },
    {
      userId: null,
      projectType: 'MENUISERIE',
      description: 'Changement de 6 fenetres double vitrage dans un appartement au 3eme etage.',
      summary: 'Remplacement 6 fenetres double vitrage appartement',
      city: 'Lyon',
      postalCode: '69003',
      department: '69',
      budget: 'MEDIUM',
      urgency: 'SOON',
      propertyType: 'APARTMENT',
      propertySize: 65,
      qualityScore: 70,
      status: 'CONTACTED',
      paymentStatus: 'PAID',
      paymentAmount: 200,
      paidAt: new Date(Date.now() - 259200000),
      contactedAt: new Date(Date.now() - 86400000),
      aiTags: JSON.stringify(['Menuiserie', 'Fenetres']),
    },
    {
      userId: null,
      projectType: 'SALLE_DE_BAIN',
      description: 'Refection complete de la salle de bain : douche a litalienne, double vasque, carrelage.',
      summary: 'Renovation salle de bain complete',
      city: 'Marseille',
      postalCode: '13008',
      department: '13',
      budget: 'MEDIUM',
      urgency: 'FLEXIBLE',
      propertyType: 'APARTMENT',
      propertySize: 8,
      qualityScore: 65,
      status: 'CONVERTED',
      paymentStatus: 'PAID',
      paymentAmount: 200,
      paidAt: new Date(Date.now() - 604800000),
      convertedAt: new Date(Date.now() - 172800000),
      aiTags: JSON.stringify(['Salle de bain', 'Renovation']),
    },
  ]

  for (const leadData of leads) {
    const lead = await prisma.lead.create({
      data: leadData,
    })

    // Create activity for each lead
    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: 'CREATED',
        description: 'Lead cree',
        actorType: 'SYSTEM',
      },
    })

    if (lead.paymentStatus === 'PAID') {
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: 'PAYMENT',
          description: 'Paiement recu',
          actorType: 'SYSTEM',
        },
      })
    }

    console.log('Created lead:', lead.id)
  }

  // Create settings
  await prisma.setting.upsert({
    where: { key: 'payment_amount' },
    update: {},
    create: {
      key: 'payment_amount',
      value: '200',
      description: 'Montant du micro-paiement en centimes',
    },
  })

  await prisma.setting.upsert({
    where: { key: 'sla_hours' },
    update: {},
    create: {
      key: 'sla_hours',
      value: '48',
      description: 'Delai SLA pour le premier contact en heures',
    },
  })

  console.log('Seeding completed!')
  console.log('')
  console.log('Comptes de test:')
  console.log('----------------')
  console.log('Admin: admin@leadgen.fr / admin123')
  console.log('Client: client@exemple.fr / client123')
  console.log('Partner: partner@renovation.fr / partner123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
