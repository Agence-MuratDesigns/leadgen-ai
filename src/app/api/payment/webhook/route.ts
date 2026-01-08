import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    )
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent
      const leadId = paymentIntent.metadata.leadId

      if (leadId) {
        await prisma.lead.update({
          where: { id: leadId },
          data: {
            status: 'PAID',
            paymentStatus: 'PAID',
            paidAt: new Date(),
          },
        })

        // Create activity log
        await prisma.leadActivity.create({
          data: {
            leadId,
            type: 'PAYMENT',
            description: 'Paiement recu avec succes',
            actorType: 'SYSTEM',
            metadata: JSON.stringify({
              paymentIntentId: paymentIntent.id,
              amount: paymentIntent.amount,
            }),
          },
        })
      }
      break
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent
      const leadId = paymentIntent.metadata.leadId

      if (leadId) {
        await prisma.leadActivity.create({
          data: {
            leadId,
            type: 'PAYMENT_FAILED',
            description: 'Echec du paiement',
            actorType: 'SYSTEM',
            metadata: JSON.stringify({
              paymentIntentId: paymentIntent.id,
              error: paymentIntent.last_payment_error?.message,
            }),
          },
        })
      }
      break
    }

    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge
      const paymentIntentId = charge.payment_intent as string

      const lead = await prisma.lead.findFirst({
        where: { paymentId: paymentIntentId },
      })

      if (lead) {
        await prisma.lead.update({
          where: { id: lead.id },
          data: {
            status: 'REFUNDED',
            paymentStatus: 'REFUNDED',
          },
        })

        await prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            type: 'REFUND',
            description: 'Paiement rembourse',
            actorType: 'SYSTEM',
          },
        })
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}
