-- Minimal Meta Pixel Purchase deduplication only.
-- Additive changes; existing order data is preserved.
ALTER TABLE orders ADD COLUMN meta_purchase_token_hash TEXT;
ALTER TABLE orders ADD COLUMN meta_purchase_claimed_at TEXT;
CREATE UNIQUE INDEX idx_orders_meta_purchase_token_hash
ON orders(meta_purchase_token_hash)
WHERE meta_purchase_token_hash IS NOT NULL;
