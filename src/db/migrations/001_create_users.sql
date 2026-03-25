CREATE TABLE IF NOT EXISTS users (
    id                  SERIAL PRIMARY KEY,
    line_user_id        VARCHAR(64) UNIQUE NOT NULL,
    display_name        VARCHAR(255),
    picture_url         TEXT,
    tier                VARCHAR(10) NOT NULL DEFAULT 'free',
    pro_expires_at      TIMESTAMPTZ,
    billing_cycle_day   INT NOT NULL DEFAULT 1,
    timezone            VARCHAR(50) NOT NULL DEFAULT 'Asia/Bangkok',
    language            VARCHAR(10) NOT NULL DEFAULT 'th',
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    followed_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    unfollowed_at       TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
