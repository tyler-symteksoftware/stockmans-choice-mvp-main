-- =============================================================================
-- Trigger: update winning_bidder_id and current_price on lots when a bid is placed
-- Feature: 005-lot-schema-updates
-- =============================================================================

CREATE OR REPLACE FUNCTION public.update_lot_on_bid()
RETURNS trigger AS $$
BEGIN
  UPDATE public.lots
  SET winning_bidder_id = NEW.bidder_id,
      current_price = NEW.amount
  WHERE id = NEW.lot_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_update_lot_on_bid
  AFTER INSERT ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.update_lot_on_bid();
