import { getStripeSync } from './stripeClient.js';
import pool from './db.js';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    const event = await sync.processWebhook(payload, signature);

    if (!event) return;

    try {
      if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
        const sub = event.data.object as any;
        if (sub.status === 'active' || sub.status === 'trialing') {
          await pool.query(
            'UPDATE users SET is_premium = true WHERE stripe_customer_id = $1',
            [sub.customer]
          );
        } else if (sub.status === 'canceled' || sub.status === 'unpaid') {
          await pool.query(
            'UPDATE users SET is_premium = false WHERE stripe_customer_id = $1',
            [sub.customer]
          );
        }
      }

      if (event.type === 'customer.subscription.deleted') {
        const sub = event.data.object as any;
        await pool.query(
          'UPDATE users SET is_premium = false WHERE stripe_customer_id = $1',
          [sub.customer]
        );
      }
    } catch (err) {
      console.error('[webhook] Post-processing error:', err);
    }
  }
}
