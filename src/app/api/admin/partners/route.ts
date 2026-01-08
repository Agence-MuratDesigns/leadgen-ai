import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, hashPassword } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 })
    }

    const partners = await prisma.partner.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        _count: {
          select: {
            leads: true,
          },
        },
      },
    })

    return NextResponse.json({ partners })
  } catch (error) {
    console.error('Get partners error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la recuperation des partenaires' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 })
    }

    const body = await request.json()
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      companyName,
      siret,
      contactEmail,
      contactPhone,
      departments,
      serviceTypes,
      maxLeadsPerMonth,
      pricePerLead,
    } = body

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Cette adresse email est deja utilisee' },
        { status: 400 }
      )
    }

    const hashedPassword = await hashPassword(password)

    // Create user and partner in transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: 'PARTNER',
        },
      })

      const partner = await tx.partner.create({
        data: {
          userId: user.id,
          companyName,
          siret,
          contactEmail: contactEmail || email,
          contactPhone: contactPhone || phone,
          departments: JSON.stringify(departments || []),
          serviceTypes: JSON.stringify(serviceTypes || []),
          maxLeadsPerMonth: maxLeadsPerMonth || 50,
          pricePerLead: pricePerLead || 1500,
        },
      })

      return { user, partner }
    })

    return NextResponse.json({
      partner: {
        ...result.partner,
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
        },
      },
    })
  } catch (error) {
    console.error('Create partner error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la creation du partenaire' },
      { status: 500 }
    )
  }
}
