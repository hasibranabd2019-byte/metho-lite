-- Security and Meta Pixel reliability for Preview branch
ALTER TABLE orders ADD COLUMN meta_purchase_token_hash TEXT;
ALTER TABLE orders ADD COLUMN meta_purchase_claimed_at TEXT;
CREATE UNIQUE INDEX idx_orders_meta_purchase_token_hash ON orders(meta_purchase_token_hash) WHERE meta_purchase_token_hash IS NOT NULL;
CREATE TABLE admin_login_attempts (
  key_hash TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  window_started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  blocked_until TEXT
);
CREATE INDEX idx_admin_login_attempts_window ON admin_login_attempts(window_started_at);
