import { NextRequest, NextResponse } from 'next/server'
import { createPaymentIntent } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { leadId, context } = body

    const amount = parseInt(process.env.PAYMENT_AMOUNT_CENTS || '200')

    // Create or update lead
    let lead
    if (leadId) {
      lead = await prisma.lead.update({
        where: { id: leadId },
        data: {
          status: 'PENDING_PAYMENT',
          paymentAmount: amount,
        },
      })
    } else {
      lead = await prisma.lead.create({
        data: {
          projectType: context.projectType || 'AUTRE',
          description: context.description || '',
          propertyType: context.propertyType,
          propertySize: context.propertySize,
          city: context.location?.city,
          postalCode: context.location?.postalCode,
          budget: context.budget,
          urgency: context.urgency,
          status: 'PENDING_PAYMENT',
          paymentAmount: amount,
          qualityScore: context.qualityScore || 0,
          aiTags: JSON.stringify(context.tags || []),
          aiAnalysis: JSON.stringify(context),
        },
      })
    }

    // Create Stripe payment intent
    const paymentIntent = await createPaymentIntent(amount, {
      leadId: lead.id,
    })

    // Update lead with payment intent ID
    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        paymentId: paymentIntent.id,
      },
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      leadId: lead.id,
    })
  } catch (error) {
    console.error('Payment intent creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create payment intent' },
      { status: 500 }
    )
  }
}
