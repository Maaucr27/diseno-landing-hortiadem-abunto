-- Ejecuta este SQL en tu base de datos PostgreSQL / NeonDB
-- para habilitar la persistencia de eventos y logo de marca.

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Evento',
  description TEXT NOT NULL,
  start_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  duration TEXT NOT NULL,
  location TEXT NOT NULL,
  location_url TEXT,
  image TEXT,
  price INTEGER,
  capacity TEXT,
  cta_label TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY,
  logo_url TEXT,
  logo_alt TEXT NOT NULL DEFAULT 'Logo de Hortiadem Abunto',
  brand_name TEXT NOT NULL DEFAULT 'Hortiadem',
  brand_highlight TEXT NOT NULL DEFAULT 'Abunto',
  show_brand_text BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
