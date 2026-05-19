const BASE = '/api';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

async function post<T>(path: string, body?: object): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || `POST ${path} failed: ${res.status}`);
  }
  return res.json();
}

async function patch<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error || `PATCH ${path} failed: ${res.status}`);
  }
  return res.json();
}

async function del<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`DELETE ${path} failed: ${res.status}`);
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const register = (email: string, password: string) =>
  post<{ id: number; name: string; email: string; created_at: string }>('/auth/register', { email, password });

export const login = (email: string, password: string) =>
  post<{ id: number; name: string; email: string; created_at: string }>('/auth/login', { email, password });

// ── Users ─────────────────────────────────────────────────────────────────────
export const createUser = (name: string) =>
  post<{ id: number; name: string; created_at: string }>('/users', { name });

export const getUser = (id: number) =>
  get<{ id: number; name: string; created_at: string }>(`/users/${id}`);

export const updateUser = (id: number, data: { name?: string; notification_time?: string }) =>
  patch<{ id: number; name: string; created_at: string }>(`/users/${id}`, data);

// ── Quotes ────────────────────────────────────────────────────────────────────
export const getMoodQuote = (mood: string) =>
  get<{ id: number; quote_text: string; author: string }>(`/quotes/mood/${mood}`);

export const getDailyQuote = () =>
  get<{ id: number; quote_text: string; author: string }>('/quotes/daily');

export const getCategoryQuotes = (category: string) =>
  get<{ id: number; quote_text: string; author: string; category: string }[]>(
    `/quotes/category/${encodeURIComponent(category)}`
  );

// ── Affirmations ──────────────────────────────────────────────────────────────
export const getDailyAffirmation = () =>
  get<{ id: number; affirmation_text: string }>('/affirmations/daily');

// ── Moods ─────────────────────────────────────────────────────────────────────
export const saveMood = (user_id: number, mood_index: number) =>
  post<{ id: number }>('/moods', { user_id, mood_index });

export const getWeekMoods = (user_id: number) =>
  get<{ mood_index: number; date: string }[]>(`/moods/week/${user_id}`);

// ── Streak ────────────────────────────────────────────────────────────────────
export const getStreak = (user_id: number) =>
  get<{ streak: number }>(`/streak/${user_id}`);

// ── Nudges ────────────────────────────────────────────────────────────────────
export type Nudge = { id: number; quote_text: string; author: string; nudge_type: string };
export const getPendingNudge = (user_id: number) => get<Nudge | null>(`/nudges/pending/${user_id}`);
export const dismissNudge = (nudge_id: number) => post<{ ok: boolean }>(`/nudges/${nudge_id}/dismiss`);

// ── Saved quotes ──────────────────────────────────────────────────────────────
export type SavedQuote = { id: number; quote_text: string; author: string; category: string };
export const saveQuote = (user_id: number, quote_id: number) => post<{ saved: boolean }>('/saved', { user_id, quote_id });
export const unsaveQuote = (user_id: number, quote_id: number) => del<{ saved: boolean }>(`/saved/${user_id}/${quote_id}`);
export const getSavedQuotes = (user_id: number) => get<SavedQuote[]>(`/saved/${user_id}`);

// ── Intentions ────────────────────────────────────────────────────────────────
export type Intention = { id: number; intention_text: string; date: string };
export const saveIntention = (user_id: number, intention_text: string) =>
  post<Intention>('/intentions', { user_id, intention_text });
export const getTodayIntention = (user_id: number) =>
  get<Intention | null>(`/intentions/today/${user_id}`);

// ── Reflections ───────────────────────────────────────────────────────────────
export type Reflection = { id: number; how_went: string; grateful: string; release: string; date: string };
export const saveReflection = (user_id: number, how_went: string, grateful: string, release: string) =>
  post<Reflection>('/reflections', { user_id, how_went, grateful, release });
export const getTodayReflection = (user_id: number) =>
  get<Reflection | null>(`/reflections/today/${user_id}`);

// ── Push ──────────────────────────────────────────────────────────────────────
export const savePushSubscription = (user_id: number, notification_time: string, subscription: object) =>
  post<{ ok: boolean }>('/push/subscribe', { user_id, notification_time, subscription });

// ── Weekly report ─────────────────────────────────────────────────────────────
export type WeeklyReport = { moods: { mood_index: number; date: string }[]; weekStart: string };
export const getWeeklyReport = (user_id: number) => get<WeeklyReport>(`/report/weekly/${user_id}`);

// ── Journal ───────────────────────────────────────────────────────────────────
export type JournalNote = { id: number; note_text: string; date: string; created_at: string };
export type JournalMood = { id: number; mood_index: number; date: string; logged_at: string };
export type JournalData = {
  moods: JournalMood[];
  intentions: { id: number; intention_text: string; date: string }[];
  reflections: { id: number; how_went: string; grateful: string; release: string; date: string }[];
  savedQuotes: { id: number; quote_text: string; author: string; category: string; saved_at: string }[];
  notes: JournalNote[];
};
export const getJournal = (user_id: number) => get<JournalData>(`/journal/${user_id}`);
export const addJournalNote = (user_id: number, note_text: string, date: string) =>
  post<JournalNote>('/journal/notes', { user_id, note_text, date });
export const deleteJournalNote = (id: number) => del<{ ok: boolean }>(`/journal/notes/${id}`);

// ── Premium ───────────────────────────────────────────────────────────────────
export const getUserPremium = (user_id: number) =>
  get<{ is_premium: boolean }>(`/users/${user_id}/premium`);

export const createCheckout = (user_id: number, plan: 'monthly' | 'annual') =>
  post<{ url: string }>('/stripe/checkout', { user_id, plan });

export const verifyPayment = (user_id: number) =>
  get<{ premium: boolean }>(`/stripe/verify-payment/${user_id}`);
