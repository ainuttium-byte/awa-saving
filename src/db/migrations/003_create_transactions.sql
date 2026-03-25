CREATE TABLE IF NOT EXISTS transactions (
    id                  SERIAL PRIMARY KEY,
    user_id             INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id         INT REFERENCES categories(id) ON DELETE SET NULL,
    type                VARCHAR(10) NOT NULL CHECK (type IN ('expense', 'income')),
    amount              NUMERIC(12, 2) NOT NULL,
    note                TEXT,
    original_text       TEXT,
    source              VARCHAR(20) NOT NULL DEFAULT 'text' CHECK (source IN ('text', 'slip', 'voice')),
    slip_image_url      TEXT,
    ai_confidence       NUMERIC(3, 2),
    is_confirmed        BOOLEAN NOT NULL DEFAULT TRUE,
    transaction_date    DATE NOT NULL DEFAULT CURRENT_DATE,
    transaction_time    TIME,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_category ON transactions(user_id, category_id);
