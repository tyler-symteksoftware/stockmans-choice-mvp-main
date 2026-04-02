-- Seed 8 default cattle industry badges
INSERT INTO public.badges (name, image_url) VALUES
  ('Age Source Verified', '/badges/age-source-verified.svg'),
  ('Bangs Vacc', '/badges/bangs-vacc.svg'),
  ('F1 Certified', '/badges/f1-certified.svg'),
  ('Golden Certified', '/badges/golden-certified.svg'),
  ('Home Raised', '/badges/home-raised.svg'),
  ('Pregnancy AI', '/badges/pregnancy-ai.svg'),
  ('Registered', '/badges/registered.svg'),
  ('SCA Health Verified', '/badges/sca-health-verified.svg')
ON CONFLICT DO NOTHING;
