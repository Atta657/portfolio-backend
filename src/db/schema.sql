-- Neon PostgreSQL Schema
-- Run this once in your Neon SQL editor or via psql

CREATE TABLE IF NOT EXISTS contact_messages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120)  NOT NULL,
  email       VARCHAR(200)  NOT NULL,
  subject     VARCHAR(250)  NOT NULL,
  message     TEXT          NOT NULL,
  ip_address  VARCHAR(60),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Index for quick lookups by email
CREATE INDEX IF NOT EXISTS idx_contact_email ON contact_messages (email);

-- Optional: view for recent messages
CREATE OR REPLACE VIEW recent_messages AS
  SELECT id, name, email, subject, LEFT(message, 80) AS preview, created_at
  FROM contact_messages
  ORDER BY created_at DESC
  LIMIT 50;
