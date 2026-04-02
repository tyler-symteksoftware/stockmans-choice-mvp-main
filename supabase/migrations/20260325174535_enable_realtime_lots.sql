-- Enable Supabase Realtime for the lots table so that
-- Postgres Changes events are emitted on INSERT/UPDATE/DELETE.
ALTER PUBLICATION supabase_realtime ADD TABLE public.lots;
