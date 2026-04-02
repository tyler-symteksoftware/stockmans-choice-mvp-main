-- =============================================================================
-- Migration: BEFORE INSERT bid validation trigger + RLS policy update
-- Feature: 046-us-46 (Bidder Competitive Bid & Buy Now)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. BEFORE INSERT trigger: validate bid amount and lot status
--    Also handles Buy Now auto-transition when amount >= buy_now_price
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.validate_bid()
RETURNS trigger AS $$
DECLARE
  lot_status text;
  lot_current_price numeric(10,2);
  lot_buy_now_price numeric(10,2);
BEGIN
  SELECT status, current_price, buy_now_price
  INTO lot_status, lot_current_price, lot_buy_now_price
  FROM public.lots
  WHERE id = NEW.lot_id;

  -- Check lot is active
  IF lot_status != 'active' THEN
    RAISE EXCEPTION 'Lot is not accepting bids';
  END IF;

  -- Check bid exceeds current price
  IF NEW.amount <= COALESCE(lot_current_price, 0) THEN
    RAISE EXCEPTION 'Bid must exceed current price of $%',
      to_char(COALESCE(lot_current_price, 0), 'FM999,999,990.00');
  END IF;

  -- Buy Now auto-transition: if bid amount >= buy_now_price, move lot to pending_close
  IF lot_buy_now_price IS NOT NULL AND NEW.amount >= lot_buy_now_price THEN
    UPDATE public.lots
    SET status = 'pending_close',
        pending_close_at = now()
    WHERE id = NEW.lot_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_validate_bid
  BEFORE INSERT ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_bid();

-- ---------------------------------------------------------------------------
-- 2. Update bids RLS SELECT policy: allow all authenticated users to see bids
--    (needed for bid history display — bid amounts are public auction info)
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "Users can view relevant bids" ON public.bids;

CREATE POLICY "All authenticated users can view bids"
  ON public.bids
  FOR SELECT
  TO authenticated
  USING (true);
