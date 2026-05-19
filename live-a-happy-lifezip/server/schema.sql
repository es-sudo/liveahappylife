CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mood_checkins (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  mood_index INTEGER NOT NULL CHECK (mood_index >= 0 AND mood_index <= 4),
  logged_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS mood_checkins_user_day
  ON mood_checkins (user_id, DATE(logged_at));

CREATE TABLE IF NOT EXISTS quotes (
  id SERIAL PRIMARY KEY,
  mood_label VARCHAR(50),
  quote_text TEXT NOT NULL,
  author VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS affirmations (
  id SERIAL PRIMARY KEY,
  affirmation_text TEXT NOT NULL
);
