import 'dotenv/config';
import express from 'express';
import cron from 'node-cron';
import bcrypt from 'bcryptjs';
import webpush from 'web-push';
import pool from './db.js';
import { getUncachableStripeClient, getStripeSync } from './stripeClient.js';
import { WebhookHandlers } from './webhookHandlers.js';
import { runMigrations } from 'stripe-replit-sync';

const app = express();

// ── Stripe Webhook (MUST be before express.json()) ───────────────────────────
app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];
    if (!signature) return res.status(400).json({ error: 'Missing stripe-signature' });
    try {
      const sig = Array.isArray(signature) ? signature[0] : signature;
      await WebhookHandlers.processWebhook(req.body as Buffer, sig);
      res.status(200).json({ received: true });
    } catch (error: any) {
      console.error('[stripe/webhook]', error.message);
      res.status(400).json({ error: 'Webhook processing error' });
    }
  }
);

app.use(express.json());

// ── Web Push ────────────────────────────────────────────────────────────────

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_EMAIL || 'mailto:hello@liveahappylife.app',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// ── Auth ────────────────────────────────────────────────────────────────────

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  const normalEmail = email.trim().toLowerCase();
  const { rows: existing } = await pool.query('SELECT id FROM users WHERE email = $1', [normalEmail]);
  if (existing.length > 0) return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  const password_hash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
    ['Friend', normalEmail, password_hash]
  );
  res.json(rows[0]);
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1',
    [email.trim().toLowerCase()]
  );
  if (!rows.length || !rows[0].password_hash) return res.status(401).json({ error: 'No account found with that email.' });
  const valid = await bcrypt.compare(password, rows[0].password_hash);
  if (!valid) return res.status(401).json({ error: 'Incorrect password.' });
  const { password_hash, ...user } = rows[0];
  res.json(user);
});

// ── Users ────────────────────────────────────────────────────────────────────

app.post('/api/users', async (req, res) => {
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });
  const { rows } = await pool.query(
    'INSERT INTO users (name) VALUES ($1) RETURNING id, name, created_at',
    [name.trim()]
  );
  res.json(rows[0]);
});

app.get('/api/users/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, created_at FROM users WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0]);
});

app.patch('/api/users/:id', async (req, res) => {
  const { name, notification_time } = req.body;
  const updates: string[] = [];
  const values: any[] = [];
  let p = 1;
  if (name?.trim()) { updates.push(`name = $${p++}`); values.push(name.trim()); }
  if (notification_time) { updates.push(`notification_time = $${p++}`); values.push(notification_time); }
  if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });
  values.push(req.params.id);
  const { rows } = await pool.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = $${p} RETURNING id, name, created_at`,
    values
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0]);
});

// ── Quotes ──────────────────────────────────────────────────────────────────

app.get('/api/quotes/mood/:mood', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, quote_text, author FROM quotes WHERE mood_label = $1 ORDER BY RANDOM() LIMIT 1',
    [req.params.mood]
  );
  if (!rows.length) return res.status(404).json({ error: 'No quote found' });
  res.json(rows[0]);
});

app.get('/api/quotes/daily', async (req, res) => {
  const { rows: all } = await pool.query(
    'SELECT id, quote_text, author FROM quotes WHERE mood_label IS NULL ORDER BY id'
  );
  if (!all.length) return res.status(404).json({ error: 'No quotes found' });
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  res.json(all[dayOfYear % all.length]);
});

app.get('/api/quotes/category/:category', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, quote_text, author, category FROM quotes WHERE category = $1 ORDER BY id',
    [decodeURIComponent(req.params.category)]
  );
  res.json(rows);
});

// ── Affirmations ────────────────────────────────────────────────────────────

app.get('/api/affirmations/daily', async (req, res) => {
  const { rows } = await pool.query('SELECT id, affirmation_text FROM affirmations ORDER BY id');
  if (!rows.length) return res.status(404).json({ error: 'No affirmations found' });
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  res.json(rows[dayOfYear % rows.length]);
});

// ── Mood check-ins ──────────────────────────────────────────────────────────

app.post('/api/moods', async (req, res) => {
  const { user_id, mood_index } = req.body;
  if (user_id == null || mood_index == null) return res.status(400).json({ error: 'user_id and mood_index required' });
  const { rows } = await pool.query(
    `INSERT INTO mood_checkins (user_id, mood_index)
     VALUES ($1, $2)
     ON CONFLICT (user_id, DATE(logged_at))
     DO UPDATE SET mood_index = EXCLUDED.mood_index, logged_at = NOW()
     RETURNING *`,
    [user_id, mood_index]
  );
  await pool.query(
    `UPDATE daily_nudges SET shown_at = NOW()
     WHERE user_id = $1 AND nudge_date = CURRENT_DATE AND shown_at IS NULL`,
    [user_id]
  );
  res.json(rows[0]);
});

app.get('/api/moods/week/:user_id', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT mood_index, DATE(logged_at) as date
     FROM mood_checkins
     WHERE user_id = $1
       AND logged_at >= DATE_TRUNC('week', NOW())
       AND logged_at <  DATE_TRUNC('week', NOW()) + INTERVAL '7 days'
     ORDER BY logged_at`,
    [req.params.user_id]
  );
  res.json(rows);
});

// ── Streak ──────────────────────────────────────────────────────────────────

app.get('/api/streak/:user_id', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT DATE(logged_at) as day FROM mood_checkins WHERE user_id = $1 GROUP BY DATE(logged_at) ORDER BY day DESC`,
    [req.params.user_id]
  );
  if (!rows.length) return res.json({ streak: 0 });
  let streak = 0;
  let expected = new Date();
  expected.setHours(0, 0, 0, 0);
  for (const row of rows) {
    const day = new Date(row.day);
    day.setHours(0, 0, 0, 0);
    const diff = Math.round((expected.getTime() - day.getTime()) / 86400000);
    if (diff === 0 || diff === 1) { streak++; expected = day; } else break;
  }
  res.json({ streak });
});

// ── Nudges ──────────────────────────────────────────────────────────────────

app.get('/api/nudges/pending/:user_id', async (req, res) => {
  const userId = req.params.user_id;
  const { rows: checkedIn } = await pool.query(
    `SELECT id FROM mood_checkins WHERE user_id = $1 AND DATE(logged_at) = CURRENT_DATE`,
    [userId]
  );
  if (checkedIn.length > 0) return res.json(null);
  const { rows } = await pool.query(
    `SELECT dn.id, q.quote_text, q.author, dn.nudge_type
     FROM daily_nudges dn JOIN quotes q ON q.id = dn.quote_id
     WHERE dn.user_id = $1 AND dn.nudge_date = CURRENT_DATE AND dn.shown_at IS NULL
     ORDER BY dn.created_at DESC LIMIT 1`,
    [userId]
  );
  res.json(rows[0] ?? null);
});

app.post('/api/nudges/:nudge_id/dismiss', async (req, res) => {
  await pool.query(`UPDATE daily_nudges SET shown_at = NOW() WHERE id = $1`, [req.params.nudge_id]);
  res.json({ ok: true });
});

// ── Saved quotes ────────────────────────────────────────────────────────────

app.post('/api/saved', async (req, res) => {
  const { user_id, quote_id } = req.body;
  if (!user_id || !quote_id) return res.status(400).json({ error: 'user_id and quote_id required' });
  await pool.query(
    'INSERT INTO saved_quotes (user_id, quote_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [user_id, quote_id]
  );
  res.json({ saved: true });
});

app.delete('/api/saved/:user_id/:quote_id', async (req, res) => {
  await pool.query('DELETE FROM saved_quotes WHERE user_id = $1 AND quote_id = $2', [req.params.user_id, req.params.quote_id]);
  res.json({ saved: false });
});

app.get('/api/saved/:user_id', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT q.id, q.quote_text, q.author, q.category FROM saved_quotes sq JOIN quotes q ON q.id = sq.quote_id WHERE sq.user_id = $1 ORDER BY sq.saved_at DESC`,
    [req.params.user_id]
  );
  res.json(rows);
});

// ── Intentions ──────────────────────────────────────────────────────────────

app.post('/api/intentions', async (req, res) => {
  const { user_id, intention_text } = req.body;
  if (!user_id || !intention_text?.trim()) return res.status(400).json({ error: 'user_id and intention_text required' });
  const today = new Date().toISOString().split('T')[0];
  const { rows } = await pool.query(
    `INSERT INTO intentions (user_id, intention_text, date)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, date) DO UPDATE SET intention_text = EXCLUDED.intention_text
     RETURNING id, intention_text, date`,
    [user_id, intention_text.trim(), today]
  );
  res.json(rows[0]);
});

app.get('/api/intentions/today/:user_id', async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const { rows } = await pool.query(
    'SELECT id, intention_text, date FROM intentions WHERE user_id = $1 AND date = $2',
    [req.params.user_id, today]
  );
  res.json(rows[0] || null);
});

// ── Reflections ──────────────────────────────────────────────────────────────

app.post('/api/reflections', async (req, res) => {
  const { user_id, how_went, grateful, release } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  const today = new Date().toISOString().split('T')[0];
  const { rows } = await pool.query(
    `INSERT INTO reflections (user_id, how_went, grateful, release, date)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id, date) DO UPDATE
       SET how_went = EXCLUDED.how_went, grateful = EXCLUDED.grateful, release = EXCLUDED.release
     RETURNING *`,
    [user_id, how_went || '', grateful || '', release || '', today]
  );
  res.json(rows[0]);
});

app.get('/api/reflections/today/:user_id', async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const { rows } = await pool.query(
    'SELECT * FROM reflections WHERE user_id = $1 AND date = $2',
    [req.params.user_id, today]
  );
  res.json(rows[0] || null);
});

// ── Push notifications ───────────────────────────────────────────────────────

app.get('/api/push/vapid-key', (_, res) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY || '' });
});

app.post('/api/push/subscribe', async (req, res) => {
  const { user_id, subscription, notification_time } = req.body;
  if (!user_id || !subscription) return res.status(400).json({ error: 'user_id and subscription required' });
  const time = notification_time || '08:00';
  await pool.query(
    `INSERT INTO push_subscriptions (user_id, subscription, notification_time)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE
       SET subscription = EXCLUDED.subscription, notification_time = EXCLUDED.notification_time, updated_at = NOW()`,
    [user_id, JSON.stringify(subscription), time]
  );
  await pool.query('UPDATE users SET notification_time = $1 WHERE id = $2', [time, user_id]);
  res.json({ ok: true });
});

// ── Weekly report ───────────────────────────────────────────────────────────

app.get('/api/report/weekly/:user_id', async (req, res) => {
  const today = new Date();
  const mondayOffset = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - mondayOffset);
  const mondayStr = monday.toISOString().split('T')[0];
  const { rows: moods } = await pool.query(
    `SELECT mood_index, DATE(logged_at)::text as date
     FROM mood_checkins WHERE user_id = $1 AND DATE(logged_at) >= $2
     ORDER BY logged_at`,
    [req.params.user_id, mondayStr]
  );
  res.json({ moods, weekStart: mondayStr });
});

// ── Cron ────────────────────────────────────────────────────────────────────

async function scheduleNudges(nudgeType: string) {
  try {
    const { rows: users } = await pool.query(
      `SELECT id FROM users WHERE id NOT IN (SELECT user_id FROM mood_checkins WHERE DATE(logged_at) = CURRENT_DATE)`
    );
    if (!users.length) return;
    const { rows: [quote] } = await pool.query(`SELECT id FROM quotes WHERE mood_label = 'Nudge' ORDER BY RANDOM() LIMIT 1`);
    if (!quote) return;
    for (const user of users) {
      await pool.query(
        `INSERT INTO daily_nudges (user_id, nudge_date, quote_id, nudge_type) VALUES ($1, CURRENT_DATE, $2, $3) ON CONFLICT (user_id, nudge_date) DO NOTHING`,
        [user.id, quote.id, nudgeType]
      );
    }
    console.log(`[nudge:${nudgeType}] Queued for ${users.length} user(s).`);
  } catch (err) {
    console.error(`[nudge:${nudgeType}] Error:`, err);
  }
}

cron.schedule('0 10 * * *', () => scheduleNudges('morning'));
cron.schedule('0 13 * * *', () => scheduleNudges('afternoon'));
cron.schedule('0 19 * * *', () => scheduleNudges('evening'));

// Push notification delivery — runs every minute
cron.schedule('* * * * *', async () => {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return;
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const { rows } = await pool.query(
    `SELECT u.id, ps.subscription FROM push_subscriptions ps JOIN users u ON u.id = ps.user_id WHERE ps.notification_time = $1`,
    [currentTime]
  );
  if (!rows.length) return;
  const { rows: q } = await pool.query(
    `SELECT quote_text, author FROM quotes WHERE mood_label IS NULL AND category IS NULL ORDER BY RANDOM() LIMIT 1`
  );
  const quote = q[0];
  for (const row of rows) {
    const sub = typeof row.subscription === 'string' ? JSON.parse(row.subscription) : row.subscription;
    webpush.sendNotification(sub, JSON.stringify({
      title: 'Good morning 🌸',
      body: quote ? `"${quote.quote_text}" — ${quote.author}` : 'Your daily inspiration is waiting.',
      url: '/',
    })).catch((err: any) => {
      if (err.statusCode === 410 || err.statusCode === 404) {
        pool.query('DELETE FROM push_subscriptions WHERE user_id = $1', [row.id]);
      }
    });
  }
});

console.log('[server] Nudge cron: 10 AM / 1 PM / 7 PM. Push cron: every minute.');

// ── Premium Status ────────────────────────────────────────────────────────────

app.get('/api/users/:id/premium', async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  if (!userId) return res.status(400).json({ error: 'Invalid user id' });
  const { rows } = await pool.query('SELECT is_premium FROM users WHERE id = $1', [userId]);
  res.json({ is_premium: rows[0]?.is_premium ?? false });
});

// ── Stripe Checkout ───────────────────────────────────────────────────────────

app.post('/api/stripe/checkout', async (req, res) => {
  const { user_id, plan } = req.body;
  if (!user_id || !plan) return res.status(400).json({ error: 'user_id and plan required' });
  try {
    const stripe = await getUncachableStripeClient();
    const { rows: [user] } = await pool.query(
      'SELECT email, stripe_customer_id FROM users WHERE id = $1', [user_id]
    );
    if (!user) return res.status(404).json({ error: 'User not found' });

    let customerId = user.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: String(user_id) },
      });
      customerId = customer.id;
      await pool.query('UPDATE users SET stripe_customer_id = $1 WHERE id = $2', [customerId, user_id]);
    }

    const productName = 'Live a Happy Life Premium';
    const existing = await stripe.products.search({ query: `name:'${productName}' AND active:'true'` });

    let productId: string;
    if (existing.data.length > 0) {
      productId = existing.data[0].id;
    } else {
      const product = await stripe.products.create({
        name: productName,
        description: 'Unlock all premium wellness features — Monthly Growth Wrap, Vision Board Builder, and more.',
      });
      productId = product.id;
      const monthly = await stripe.prices.create({
        product: productId, unit_amount: 999, currency: 'usd', recurring: { interval: 'month' },
      });
      const annual = await stripe.prices.create({
        product: productId, unit_amount: 6999, currency: 'usd', recurring: { interval: 'year' },
      });
      await stripe.products.update(productId, {
        metadata: { monthly_price_id: monthly.id, annual_price_id: annual.id },
      });
    }

    const product = await stripe.products.retrieve(productId);
    let priceId = plan === 'monthly'
      ? product.metadata.monthly_price_id
      : product.metadata.annual_price_id;

    if (!priceId) {
      const prices = await stripe.prices.list({ product: productId, active: true });
      const price = prices.data.find(p =>
        plan === 'monthly' ? p.recurring?.interval === 'month' : p.recurring?.interval === 'year'
      );
      if (!price) return res.status(404).json({ error: 'Price not found for plan' });
      priceId = price.id;
    }

    const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0] || 'localhost:5000'}`;
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${baseUrl}/?payment=success&uid=${user_id}`,
      cancel_url: `${baseUrl}/`,
    });

    res.json({ url: session.url });
  } catch (err: any) {
    console.error('[stripe/checkout]', err.message);
    res.status(500).json({ error: err.message || 'Checkout failed' });
  }
});

// ── Stripe Verify Payment ─────────────────────────────────────────────────────

app.get('/api/stripe/verify-payment/:user_id', async (req, res) => {
  const userId = parseInt(req.params.user_id, 10);
  if (!userId) return res.status(400).json({ error: 'Invalid user id' });
  try {
    const stripe = await getUncachableStripeClient();
    const { rows: [user] } = await pool.query(
      'SELECT stripe_customer_id FROM users WHERE id = $1', [userId]
    );
    if (!user?.stripe_customer_id) return res.json({ premium: false });

    const subscriptions = await stripe.subscriptions.list({
      customer: user.stripe_customer_id, status: 'active', limit: 1,
    });
    const isPremium = subscriptions.data.length > 0;
    if (isPremium) {
      await pool.query('UPDATE users SET is_premium = true WHERE id = $1', [userId]);
    }
    res.json({ premium: isPremium });
  } catch (err: any) {
    console.error('[stripe/verify-payment]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── Journal ──────────────────────────────────────────────────────────────────

app.get('/api/journal/:user_id', async (req, res) => {
  const userId = parseInt(req.params.user_id);
  try {
    const [moodsRes, intentionsRes, reflectionsRes, quotesRes, notesRes] = await Promise.all([
      pool.query(
        `SELECT id, mood_index, DATE(logged_at)::text AS date, logged_at FROM mood_checkins WHERE user_id = $1 ORDER BY logged_at DESC`,
        [userId]
      ),
      pool.query(
        `SELECT id, intention_text, date::text FROM intentions WHERE user_id = $1 ORDER BY date DESC`,
        [userId]
      ),
      pool.query(
        `SELECT id, how_went, grateful, release, date::text FROM reflections WHERE user_id = $1 ORDER BY date DESC`,
        [userId]
      ),
      pool.query(
        `SELECT sq.id, q.quote_text, q.author, q.category, sq.saved_at FROM saved_quotes sq JOIN quotes q ON q.id = sq.quote_id WHERE sq.user_id = $1 ORDER BY sq.saved_at DESC`,
        [userId]
      ),
      pool.query(
        `SELECT id, note_text, date::text, created_at FROM journal_notes WHERE user_id = $1 ORDER BY date DESC, created_at DESC`,
        [userId]
      ),
    ]);
    res.json({
      moods: moodsRes.rows,
      intentions: intentionsRes.rows,
      reflections: reflectionsRes.rows,
      savedQuotes: quotesRes.rows,
      notes: notesRes.rows,
    });
  } catch (err: any) {
    console.error('[journal] GET error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/journal/notes', async (req, res) => {
  const { user_id, note_text, date } = req.body;
  if (!user_id || !note_text?.trim()) return res.status(400).json({ error: 'user_id and note_text required' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO journal_notes (user_id, note_text, date) VALUES ($1, $2, $3) RETURNING id, note_text, date::text, created_at`,
      [user_id, note_text.trim(), date || new Date().toISOString().split('T')[0]]
    );
    res.json(rows[0]);
  } catch (err: any) {
    console.error('[journal] POST note error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/journal/notes/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM journal_notes WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── Health ───────────────────────────────────────────────────────────────────

app.get('/api/health', (_, res) => res.json({ ok: true }));

// ── Startup ──────────────────────────────────────────────────────────────────

(async () => {
  try {
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN NOT NULL DEFAULT FALSE');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS journal_notes (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        note_text TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log('[startup] Premium DB columns ready');

    // Seed quotes for new categories (idempotent)
    const newCatQuotes: { text: string; author: string; category: string }[] = [
      // ── Boundaries ──
      { text: "Daring to set boundaries is about having the courage to love ourselves, even when we risk disappointing others.", author: "Brené Brown", category: "Boundaries" },
      { text: "No is a complete sentence.", author: "Anne Lamott", category: "Boundaries" },
      { text: "You are not required to set yourself on fire to keep others warm.", author: "Unknown", category: "Boundaries" },
      { text: "Boundaries are the distance at which I can love you and me simultaneously.", author: "Prentis Hemphill", category: "Boundaries" },
      { text: "When you say yes to others, make sure you are not saying no to yourself.", author: "Paulo Coelho", category: "Boundaries" },
      { text: "Givers need to set limits because takers rarely do.", author: "Rachel Wolchin", category: "Boundaries" },
      { text: "Saying no can be the ultimate self-care.", author: "Claudia Black", category: "Boundaries" },
      { text: "You get what you tolerate.", author: "Henry Cloud", category: "Boundaries" },
      { text: "The most loving thing you can do is be honest about what you can and cannot give.", author: "Unknown", category: "Boundaries" },
      { text: "Healthy relationships are built on mutual respect — and respect includes honouring limits.", author: "Unknown", category: "Boundaries" },
      { text: "It is not selfish to refuse what diminishes you.", author: "Cheryl Strayed", category: "Boundaries" },
      { text: "Having limits creates space for the things that truly matter.", author: "Unknown", category: "Boundaries" },
      { text: "You deserve relationships where your 'no' is respected without question.", author: "Unknown", category: "Boundaries" },
      { text: "Love without limits eventually runs out. Love with honest limits can last a lifetime.", author: "Unknown", category: "Boundaries" },
      { text: "Setting a limit is not giving up on someone. It is refusing to give up on yourself.", author: "Unknown", category: "Boundaries" },
      { text: "The moment you set a boundary, you are practising self-respect out loud.", author: "Unknown", category: "Boundaries" },
      { text: "People who honour your limits are the ones worth keeping close.", author: "Unknown", category: "Boundaries" },
      { text: "Learning to say no is learning to trust yourself.", author: "Unknown", category: "Boundaries" },
      { text: "Real love makes room for honesty — including the honesty of a clear, kind no.", author: "Unknown", category: "Boundaries" },
      { text: "You cannot give from empty. Limits are how you stay full.", author: "Unknown", category: "Boundaries" },
      // ── Anxiety & Overthinking ──
      { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman", category: "Anxiety & Overthinking" },
      { text: "Worry often gives a small thing a very large shadow.", author: "Swedish Proverb", category: "Anxiety & Overthinking" },
      { text: "The present moment is the only time over which we have dominion.", author: "Thich Nhat Hanh", category: "Anxiety & Overthinking" },
      { text: "Overthinking is the art of creating problems that weren't there.", author: "Unknown", category: "Anxiety & Overthinking" },
      { text: "The mind is a wonderful servant but a terrible master.", author: "Robin Sharma", category: "Anxiety & Overthinking" },
      { text: "Between stimulus and response there is a space. In that space is our power to choose.", author: "Viktor Frankl", category: "Anxiety & Overthinking" },
      { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott", category: "Anxiety & Overthinking" },
      { text: "Take a deep breath. It's just a bad day, not a bad life.", author: "Unknown", category: "Anxiety & Overthinking" },
      { text: "Anxiety does not empty tomorrow of its sorrows, but only empties today of its strength.", author: "Charles Spurgeon", category: "Anxiety & Overthinking" },
      { text: "Peace is the result of retraining your mind to process life as it is, rather than as you think it should be.", author: "Wayne Dyer", category: "Anxiety & Overthinking" },
      { text: "Breathe. You are exactly where you need to be.", author: "Unknown", category: "Anxiety & Overthinking" },
      { text: "What if I fall? Oh, but my darling, what if you fly?", author: "Erin Hanson", category: "Anxiety & Overthinking" },
      { text: "Your anxiety is lying to you. You are not in danger right now.", author: "Unknown", category: "Anxiety & Overthinking" },
      { text: "You don't have to believe every anxious thought that passes through your mind.", author: "Unknown", category: "Anxiety & Overthinking" },
      { text: "The curious paradox is that when I accept myself just as I am, then I can change.", author: "Carl Rogers", category: "Anxiety & Overthinking" },
      { text: "Anxiety is the dizziness of freedom.", author: "Søren Kierkegaard", category: "Anxiety & Overthinking" },
      { text: "Nothing in the universe can stop you from letting go and starting over.", author: "Guy Finley", category: "Anxiety & Overthinking" },
      { text: "Most things I've worried about never happened.", author: "Mark Twain", category: "Anxiety & Overthinking" },
      { text: "Feelings are just visitors. Let them come and go.", author: "Mooji", category: "Anxiety & Overthinking" },
      { text: "The greatest weapon against stress is our ability to choose one thought over another.", author: "William James", category: "Anxiety & Overthinking" },
      // ── Gratitude & Joy ──
      { text: "Gratitude turns what we have into enough.", author: "Melody Beattie", category: "Gratitude & Joy" },
      { text: "Joy is not in things; it is in us.", author: "Richard Wagner", category: "Gratitude & Joy" },
      { text: "The root of joy is gratefulness.", author: "David Steindl-Rast", category: "Gratitude & Joy" },
      { text: "Acknowledging the good that you already have in your life is the foundation for all abundance.", author: "Eckhart Tolle", category: "Gratitude & Joy" },
      { text: "Joy is what happens to us when we allow ourselves to recognise how good things really are.", author: "Marianne Williamson", category: "Gratitude & Joy" },
      { text: "Enjoy the little things, for one day you may look back and realise they were the big things.", author: "Robert Brault", category: "Gratitude & Joy" },
      { text: "There is always, always, always something to be thankful for.", author: "Unknown", category: "Gratitude & Joy" },
      { text: "Cultivate the habit of being grateful for every good thing that comes to you.", author: "Ralph Waldo Emerson", category: "Gratitude & Joy" },
      { text: "Let us be grateful to the people who make us happy; they are the charming gardeners who make our souls blossom.", author: "Marcel Proust", category: "Gratitude & Joy" },
      { text: "Do not spoil what you have by desiring what you have not.", author: "Epicurus", category: "Gratitude & Joy" },
      { text: "Joy does not simply happen to us. We have to choose joy and keep choosing it every day.", author: "Henri Nouwen", category: "Gratitude & Joy" },
      { text: "Gratitude is not only the greatest of virtues but the parent of all the others.", author: "Cicero", category: "Gratitude & Joy" },
      { text: "When you realise there is nothing lacking, the whole world belongs to you.", author: "Lao Tzu", category: "Gratitude & Joy" },
      { text: "A grateful heart is a magnet for miracles.", author: "Unknown", category: "Gratitude & Joy" },
      { text: "Find the good. It's all around you. Find it, showcase it, and you'll start believing in it.", author: "Jesse Owens", category: "Gratitude & Joy" },
      { text: "Joy is a decision — a really brave one — about how you are going to respond to life.", author: "Wess Stafford", category: "Gratitude & Joy" },
      { text: "The happiness of your life depends on the quality of your thoughts.", author: "Marcus Aurelius", category: "Gratitude & Joy" },
      { text: "It is not joy that makes us grateful. It is gratitude that makes us joyful.", author: "David Steindl-Rast", category: "Gratitude & Joy" },
      { text: "Count your blessings, not your troubles.", author: "Unknown", category: "Gratitude & Joy" },
      { text: "The present moment always will have been. Nothing can take away what was good.", author: "Unknown", category: "Gratitude & Joy" },
      // ── Self Worth ──
      { text: "You yourself, as much as anybody in the entire universe, deserve your love and affection.", author: "Buddha", category: "Self Worth" },
      { text: "Your value doesn't decrease based on someone's inability to see your worth.", author: "Unknown", category: "Self Worth" },
      { text: "You are enough. You have enough. You do enough.", author: "Unknown", category: "Self Worth" },
      { text: "You alone are enough. You have nothing to prove to anybody.", author: "Maya Angelou", category: "Self Worth" },
      { text: "Owning our story and loving ourselves through that process is the bravest thing we'll ever do.", author: "Brené Brown", category: "Self Worth" },
      { text: "Your worth is not measured by your productivity.", author: "Unknown", category: "Self Worth" },
      { text: "You are not a drop in the ocean. You are the entire ocean in a drop.", author: "Rumi", category: "Self Worth" },
      { text: "How you love yourself is how you teach others to love you.", author: "Rupi Kaur", category: "Self Worth" },
      { text: "I am not what happened to me. I am what I choose to become.", author: "Carl Jung", category: "Self Worth" },
      { text: "The most powerful relationship you will ever have is the relationship with yourself.", author: "Steve Maraboli", category: "Self Worth" },
      { text: "Know your worth. You must find the courage to leave the table if respect is no longer being served.", author: "Tene Edwards", category: "Self Worth" },
      { text: "You are worthy of love and belonging.", author: "Brené Brown", category: "Self Worth" },
      { text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.", author: "Ralph Waldo Emerson", category: "Self Worth" },
      { text: "Never bend your head. Always hold it high. Look the world straight in the eye.", author: "Helen Keller", category: "Self Worth" },
      { text: "Once you embrace your value, talents and strengths, it neutralises when others think less of you.", author: "Rob Liano", category: "Self Worth" },
      { text: "You were born an original. Don't die a copy.", author: "John Mason", category: "Self Worth" },
      { text: "Self-worth comes from one thing — thinking that you are worthy.", author: "Wayne Dyer", category: "Self Worth" },
      { text: "The things that make me different are the things that make me.", author: "A. A. Milne", category: "Self Worth" },
      { text: "You are allowed to be both a masterpiece and a work in progress simultaneously.", author: "Sophia Bush", category: "Self Worth" },
      { text: "If you hear a voice within you say you cannot paint, then by all means paint, and that voice will be silenced.", author: "Vincent van Gogh", category: "Self Worth" },
    ];
    for (const q of newCatQuotes) {
      await pool.query(
        `INSERT INTO quotes (quote_text, author, category)
         SELECT $1::varchar, $2::varchar, $3::varchar
         WHERE NOT EXISTS (SELECT 1 FROM quotes WHERE quote_text = $1::varchar AND category = $3::varchar)`,
        [q.text, q.author, q.category]
      );
    }
    console.log('[startup] New category quotes seeded');
  } catch (err) {
    console.error('[startup] DB migration error:', err);
  }

  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (databaseUrl) {
      await runMigrations({ databaseUrl, schema: 'stripe' });
      const stripeSync = await getStripeSync();
      const webhookBaseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      await stripeSync.findOrCreateManagedWebhook(`${webhookBaseUrl}/api/stripe/webhook`);
      stripeSync.syncBackfill().catch(err => console.error('[stripe] Backfill error:', err));
      console.log('[startup] Stripe initialized');
    }
  } catch (err: any) {
    console.warn('[startup] Stripe init skipped (integration not yet connected):', err.message);
  }

  const PORT = process.env.API_PORT || 3001;
  app.listen(PORT, () => console.log(`API server running on port ${PORT}`));
})();
