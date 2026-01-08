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

    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Non autorise' }, { status: 401 })
    }

    const lead = await prisma.lead.findUnique({
      where: { id },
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
        partner: true,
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

    return NextResponse.json({ lead })
  } catch (error) {
    console.error('Get admin lead error:', error)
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

    if (!session || session.role !== 'ADMIN') {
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

    const updateData: Record<string, unknown> = {}

    if (status) {
      updateData.status = status

      // Update related timestamps
      if (status === 'CONTACTED') {
        updateData.contactedAt = new Date()
      } else if (status === 'CONVERTED') {
        updateData.convertedAt = new Date()
      }
    }

    if (assignedTo !== undefined) {
      updateData.assignedTo = assignedTo
      updateData.assignedAt = assignedTo ? new Date() : null

      // If assigning to a partner, update partner stats
      if (assignedTo) {
        await prisma.partner.update({
          where: { id: assignedTo },
          data: {
            totalLeadsReceived: { increment: 1 },
            currentMonthLeads: { increment: 1 },
          },
        })
      }
    }

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: updateData,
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
        partner: true,
      },
    })

    // Log activity
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        type: status ? 'STATUS_CHANGE' : 'ASSIGNED',
        description: status
          ? `Statut change vers ${status}`
          : `Lead assigne a un partenaire`,
        actorId: session.userId,
        actorType: 'ADMIN',
        metadata: JSON.stringify({ status, assignedTo, notes }),
      },
    })

    // Create notification for user if status changed
    if (status && lead.userId) {
      await prisma.notification.create({
        data: {
          userId: lead.userId,
          type: 'LEAD_STATUS_UPDATE',
          title: 'Mise a jour de votre demande',
          message: `Le statut de votre demande a ete mis a jour`,
          link: `/dashboard/leads/${id}`,
        },
      })
    }

    return NextResponse.json({ lead: updatedLead })
  } catch (error) {
    console.error('Update admin lead error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise a jour du lead' },
      { status: 500 }
    )
  }
}
