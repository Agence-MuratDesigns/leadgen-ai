import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    const { id } = await params

    if (!session) {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 })
    }

    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        activities: {
          orderBy: { createdAt: 'desc' },
        },
        documents: true,
        conversation: {
          include: {
            messages: {
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    })

    if (!lead) {
      return NextResponse.json({ error: 'Lead non trouve' }, { status: 404 })
    }

    // Check access rights
    if (session.role === 'CLIENT' && lead.userId !== session.userId) {
      return NextResponse.json({ error: 'Acces refuse' }, { status: 403 })
    }

    return NextResponse.json({ lead })
  } catch (error) {
    console.error('Get lead error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la recuperation du lead' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    const { id } = await params

    if (!session) {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 })
    }

    const body = await request.json()
    const { status, assignedTo, notes } = body

    const lead = await prisma.lead.findUnique({
      where: { id },
    })

    if (!lead) {
      return NextResponse.json({ error: 'Lead non trouve' }, { status: 404 })
    }

    // Only admins can update leads
    if (session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Acces refuse' }, { status: 403 })
    }

    const updateData: Record<string, unknown> = {}

    if (status) {
      updateData.status = status
    }

    if (assignedTo !== undefined) {
      updateData.assignedTo = assignedTo
      updateData.assignedAt = assignedTo ? new Date() : null
    }

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: updateData,
    })

    // Log activity
    if (status || assignedTo) {
      await prisma.leadActivity.create({
        data: {
          leadId: id,
          type: status ? 'STATUS_CHANGE' : 'ASSIGNED',
          description: status
            ? `Statut change vers ${status}`
            : `Assigne a un partenaire`,
          actorId: session.userId,
          actorType: 'ADMIN',
          metadata: JSON.stringify({ status, assignedTo, notes }),
        },
      })
    }

    return NextResponse.json({ lead: updatedLead })
  } catch (error) {
    console.error('Update lead error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise a jour du lead' },
      { status: 500 }
    )
  }
}
