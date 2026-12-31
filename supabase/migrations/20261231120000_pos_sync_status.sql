-- Phase 1 automation: track mirroring each website order into the POS
-- (Pending Bills) so a failed sync is visible and can be retried later.
-- pos_sync_status: pending | synced | duplicate | failed
-- Safe to run more than once.

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS pos_sync_status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS pos_held_bill_id text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS pos_sync_error text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS pos_synced_at timestamptz;

CREATE INDEX IF NOT EXISTS orders_pos_sync_status_idx
  ON public.orders (pos_sync_status, created_at DESC);
