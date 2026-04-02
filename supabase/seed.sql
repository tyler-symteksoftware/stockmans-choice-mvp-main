-- =============================================================================
-- Seed Data: Stockmans Choice MVP
-- Feature: 005-lot-schema-updates (updated from 001-supabase-local-setup)
--
-- Strategy: TRUNCATE + INSERT (reset to known state on each run)
-- Run via: npx supabase db reset
-- =============================================================================

-- Ensure pgcrypto functions (crypt, gen_salt) are accessible
SET search_path TO public, extensions;

-- ---------------------------------------------------------------------------
-- Clean slate (FK-safe order: children first, then parents)
-- ---------------------------------------------------------------------------
TRUNCATE public.media_links CASCADE;
TRUNCATE public.lot_vaccinations CASCADE;
TRUNCATE public.vaccines CASCADE;
TRUNCATE public.lot_badges CASCADE;
TRUNCATE public.bids CASCADE;
TRUNCATE public.lots CASCADE;
TRUNCATE public.badges RESTART IDENTITY CASCADE;
TRUNCATE public.territories CASCADE;
TRUNCATE public.profiles CASCADE;

-- Remove any previously seeded auth users
DELETE FROM auth.users WHERE email IN (
  'seller1@test.local',
  'seller2@test.local',
  'buyer1@test.local',
  'buyer2@test.local',
  'admin@test.local',
  'holly@test.local',
  'bradley@test.local',
  'jason@test.local'
);

-- ---------------------------------------------------------------------------
-- 1. Auth users (8 total: 2 sellers, 2 buyers, 1 admin + Holly, Bradley, Jason)
--    Using fixed UUIDs so profiles/lots/bids can reference them.
--    Password: password123 (bcrypt hash)
-- ---------------------------------------------------------------------------
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new,
  email_change, raw_app_meta_data, raw_user_meta_data,
  is_super_admin
) VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    'a1111111-1111-1111-1111-111111111111',
    'authenticated', 'authenticated',
    'seller1@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Ranch Master Bob"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a2222222-2222-2222-2222-222222222222',
    'authenticated', 'authenticated',
    'seller2@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Cattlewoman Sue"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'b1111111-1111-1111-1111-111111111111',
    'authenticated', 'authenticated',
    'buyer1@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Bidder Jake"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'b2222222-2222-2222-2222-222222222222',
    'authenticated', 'authenticated',
    'buyer2@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Rancher Meg"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'c1111111-1111-1111-1111-111111111111',
    'authenticated', 'authenticated',
    'admin@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Admin Pat"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'cf70cb83-d74a-4489-a4e4-0f923069d4f8',
    'authenticated', 'authenticated',
    'holly@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Holly Admin"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '497db85f-ec69-46de-b8c5-b80b5cd3973f',
    'authenticated', 'authenticated',
    'bradley@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Bradley Bidder"}',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'd256acda-6521-46b9-9d80-603c2ffd2940',
    'authenticated', 'authenticated',
    'jason@test.local',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(), now(), now(),
    '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Jason Bidder"}',
    false
  );

-- Create identities for each user (required for Supabase Auth sign-in)
INSERT INTO auth.identities (
  id, user_id, identity_data, provider, provider_id,
  last_sign_in_at, created_at, updated_at
) VALUES
  (
    'a1111111-1111-1111-1111-111111111111',
    'a1111111-1111-1111-1111-111111111111',
    jsonb_build_object('sub', 'a1111111-1111-1111-1111-111111111111', 'email', 'seller1@test.local'),
    'email', 'a1111111-1111-1111-1111-111111111111',
    now(), now(), now()
  ),
  (
    'a2222222-2222-2222-2222-222222222222',
    'a2222222-2222-2222-2222-222222222222',
    jsonb_build_object('sub', 'a2222222-2222-2222-2222-222222222222', 'email', 'seller2@test.local'),
    'email', 'a2222222-2222-2222-2222-222222222222',
    now(), now(), now()
  ),
  (
    'b1111111-1111-1111-1111-111111111111',
    'b1111111-1111-1111-1111-111111111111',
    jsonb_build_object('sub', 'b1111111-1111-1111-1111-111111111111', 'email', 'buyer1@test.local'),
    'email', 'b1111111-1111-1111-1111-111111111111',
    now(), now(), now()
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'b2222222-2222-2222-2222-222222222222',
    jsonb_build_object('sub', 'b2222222-2222-2222-2222-222222222222', 'email', 'buyer2@test.local'),
    'email', 'b2222222-2222-2222-2222-222222222222',
    now(), now(), now()
  ),
  (
    'c1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    jsonb_build_object('sub', 'c1111111-1111-1111-1111-111111111111', 'email', 'admin@test.local'),
    'email', 'c1111111-1111-1111-1111-111111111111',
    now(), now(), now()
  ),
  (
    'cf70cb83-d74a-4489-a4e4-0f923069d4f8',
    'cf70cb83-d74a-4489-a4e4-0f923069d4f8',
    jsonb_build_object('sub', 'cf70cb83-d74a-4489-a4e4-0f923069d4f8', 'email', 'holly@test.local'),
    'email', 'cf70cb83-d74a-4489-a4e4-0f923069d4f8',
    now(), now(), now()
  ),
  (
    '497db85f-ec69-46de-b8c5-b80b5cd3973f',
    '497db85f-ec69-46de-b8c5-b80b5cd3973f',
    jsonb_build_object('sub', '497db85f-ec69-46de-b8c5-b80b5cd3973f', 'email', 'bradley@test.local'),
    'email', '497db85f-ec69-46de-b8c5-b80b5cd3973f',
    now(), now(), now()
  ),
  (
    'd256acda-6521-46b9-9d80-603c2ffd2940',
    'd256acda-6521-46b9-9d80-603c2ffd2940',
    jsonb_build_object('sub', 'd256acda-6521-46b9-9d80-603c2ffd2940', 'email', 'jason@test.local'),
    'email', 'd256acda-6521-46b9-9d80-603c2ffd2940',
    now(), now(), now()
  );

-- ---------------------------------------------------------------------------
-- 2. Profiles (5 total, matching auth users)
-- ---------------------------------------------------------------------------
INSERT INTO public.profiles (id, display_name, role, bidder_number) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Ranch Master Bob', 'seller', 100),
  ('a2222222-2222-2222-2222-222222222222', 'Cattlewoman Sue', 'seller', 101),
  ('b1111111-1111-1111-1111-111111111111', 'Bidder Jake', 'bidder', 102),
  ('b2222222-2222-2222-2222-222222222222', 'Rancher Meg', 'bidder', 103),
  ('c1111111-1111-1111-1111-111111111111', 'Admin Pat', 'admin', 104),
  ('cf70cb83-d74a-4489-a4e4-0f923069d4f8', 'Holly Admin', 'admin', 105),
  ('497db85f-ec69-46de-b8c5-b80b5cd3973f', 'Bradley Bidder', 'bidder', 106),
  ('d256acda-6521-46b9-9d80-603c2ffd2940', 'Jason Bidder', 'bidder', 107);

-- Advance the profiles bidder_number sequence past seeded values
SELECT setval(pg_get_serial_sequence('public.profiles', 'bidder_number'), 107);

-- ---------------------------------------------------------------------------
-- 3. Territories (3 regions — BIGINT auto-increment PK after consolidation)
-- ---------------------------------------------------------------------------
INSERT INTO public.territories (name, manager_name, manager_phone, manager_email) VALUES
  ('North Texas', 'John Smith', '806-555-1234', 'john.smith@stockmanschoice.com'),
  ('South Texas', 'Maria Garcia', '210-555-5678', 'maria.garcia@stockmanschoice.com'),
  ('Montana', 'Bill Thompson', '406-555-9012', 'bill.thompson@stockmanschoice.com');

-- ---------------------------------------------------------------------------
-- 5. Lots (8 total: mix of statuses including pending_close and withdrawn)
-- ---------------------------------------------------------------------------
INSERT INTO public.lots (
  id, description,
  current_price, status,
  winning_bidder_id, final_price,
  -- cattle-specific columns
  head_count, sex, category, frame, flesh, horns, weight_variance,
  net_weight_lbs, gross_weight_lbs, shrink_pct, freight_adjustment,
  weighing_conditions, slide_per_cwt,
  origin, region, current_location,
  delivery_start, delivery_end, delivery_terms, is_oversized,
  vaccinations, implant, implant_date, feed,
  age_source_verified, comments,
  -- frontend-required columns
  title, buy_now_price, reserve_price, territory_id, age,
  -- new 005 columns
  address_city, address_state
) VALUES
  -- Active lot
  (
    1000,
    'Top-quality registered Black Angus bull. Excellent bloodlines, proven sire. Calm temperament, easy to handle. Current on all vaccinations.',
    3200.00, 'active',
    NULL, NULL,
    1, 'bull', 'REGISTERED BULLS', 'Large', 'Fleshy', 'None', 'Even',
    2150, 2216, 3.00, NULL,
    'Weigh on ground w/a 3%', NULL,
    'Ranch Raised MT', 2, 'Ranch, 10 mile(s) S of Miles City, MT',
    '2026-03-10', '2026-03-20', 'Buyers Option FOB Pens', false,
    'Complete Cattlemaster Gold FP 5L5 & Vira Shield 6VL5 HB', NULL, NULL, 'Grass & hay',
    true, 'Proven herd sire, gentle disposition',
    'Registered Angus Bull - 2yr', 4500.00, 3000.00, (SELECT id FROM public.territories WHERE name = 'Montana'), '2 years',
    'Miles City', 'MT'
  ),
  -- Draft lot
  (
    1001,
    'Ten head of quality Hereford heifers, 14-16 months old. Ready for breeding. All have been dewormed and vaccinated.',
    8000.00, 'draft',
    NULL, NULL,
    10, 'heifer', 'OPEN HEIFERS', 'Med', 'Medium', 'None', 'Even',
    7500, 7732, 3.00, 275.00,
    'Gather ASAP & weigh on ground w/a 3%', 10.00,
    'Ranch Raised NE', 3, 'Ranch, 5 mile(s) E of Valentine, NE',
    '2026-03-15', '2026-03-25', 'Rep''s Option FOB Pens', false,
    'Purchased as VAC 45+. Boosted with Express 5 PHM, Vision 7 & Cydectin', 'Ralgro', '2025-11-15', 'Native grass, supplement cubes & prairie hay',
    false, 'Quality set of heifers from one ranch',
    'Hereford Heifers - 10 Head', 12000.00, 9000.00, NULL, '14-16 months',
    NULL, NULL
  ),
  -- Closed lot (sale completed)
  (
    1002,
    'Solid 7-year-old Quarter Horse gelding. Ranch-broke, good with cattle. Loads and hauls well. No vices.',
    6800.00, 'closed',
    102, 6800.00,
    NULL, NULL, 'OPEN HEIFERS', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    NULL, NULL, NULL,
    NULL, NULL, NULL, false,
    NULL, NULL, NULL, NULL,
    false, NULL,
    'Quarter Horse Gelding - Ranch Broke', NULL, 5000.00, (SELECT id FROM public.territories WHERE name = 'Montana'), '7 years',
    'Billings', 'MT'
  ),
  -- Active lot
  (
    1003,
    'Two well-trained Border Collies, ages 3 and 5. Work as a team. Excellent with cattle and sheep. Started on voice and whistle commands.',
    2400.00, 'active',
    NULL, NULL,
    NULL, NULL, 'OPEN HEIFERS', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    NULL, NULL, NULL,
    NULL, NULL, NULL, false,
    NULL, NULL, NULL, NULL,
    false, NULL,
    'Trained Border Collies - Pair', 3500.00, 2000.00, (SELECT id FROM public.territories WHERE name = 'North Texas'), '3 and 5 years',
    'Amarillo', 'TX'
  ),
  -- Draft lot
  (
    1004,
    'Eight head of Simmental cross calves, freshly weaned. Approximately 500-550 lbs each. Ready to go to new pasture.',
    6000.00, 'draft',
    NULL, NULL,
    8, 'calf', 'OPEN HEIFERS', 'Med - Med Lg', 'Medium', 'None', 'Uneven',
    69160, 71299, 3.00, 350.00,
    'Gather ASAP & weigh on ground w/a 3%', 14.00,
    'Purchased KS SLA', 4, 'Growyard, 3 mile(s) N of Ingalls, KS which is 30 mile(s) W of Dodge City, KS',
    '2026-03-02', '2026-03-13', 'Rep''s Option FOB Pens', true,
    'Purchased as VAC 60. Seller boosted with Pyramid 3 LPH, Vision 7 & Noramectin', 'Synovex Choice', '2025-12-13', 'Ground hay, wet distillers, sorghum silage & cracked corn',
    false, 'Purchased from SW Cattle on SLA',
    'Charolais Cross Calves - 8 Head', NULL, 7000.00, NULL, 'Freshly weaned',
    NULL, NULL
  ),
  -- Closed lot
  (
    1005,
    'Two hundred round bales of Bermuda hay from 2025 cutting. Stored in barn, no rain damage. Average weight 1200 lbs per bale.',
    4200.00, 'closed',
    103, 4200.00,
    NULL, NULL, 'OPEN HEIFERS', NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    NULL, NULL, NULL,
    NULL, NULL, NULL, false,
    NULL, NULL, NULL, NULL,
    false, NULL,
    'Bermuda Hay - 200 Round Bales', NULL, 3500.00, (SELECT id FROM public.territories WHERE name = 'South Texas'), '2025 cutting',
    'San Antonio', 'TX'
  ),
  -- Pending close lot (buy-now was hit)
  (
    1006,
    'Twenty head of Black Baldy steers, 700-750 lbs. Backgrounded 60 days, ready for feedlot.',
    18000.00, 'pending_close',
    102, NULL,
    20, 'steer', 'OPEN HEIFERS', 'Med Lg', 'Medium', 'None', 'Even',
    14500, 14936, 3.00, NULL,
    'Weigh on ground w/a 3%', 12.00,
    'Ranch Raised TX', 4, 'Feedlot, 5 mile(s) W of Wichita Falls, TX',
    '2026-03-12', '2026-03-22', 'Buyers Option FOB Pens', false,
    'VAC 45+, Boosted with Express 5 PHM', NULL, NULL, 'Grass & supplement',
    true, 'Quality set of steers, uniform',
    'Black Baldy Steers - 20 Head', 18000.00, 16000.00, (SELECT id FROM public.territories WHERE name = 'North Texas'), '12-14 months',
    'Wichita Falls', 'TX'
  ),
  -- Withdrawn lot
  (
    1007,
    'Five head of Longhorn cows, ages 4-8. All bred, calving March-April.',
    5000.00, 'withdrawn',
    NULL, NULL,
    5, 'cow', 'BRED COWS', 'Large', 'Thin', 'Large', 'Even',
    NULL, NULL, NULL, NULL,
    NULL, NULL,
    NULL, NULL, NULL,
    NULL, NULL, NULL, false,
    NULL, NULL, NULL, NULL,
    false, 'Withdrawn - seller decided to keep herd',
    'Texas Longhorn Cows - 5 Head', 8000.00, 6000.00, (SELECT id FROM public.territories WHERE name = 'South Texas'), '4-8 years',
    'Laredo', 'TX'
  );

-- Set pending_close_at for the pending_close lot (simulates buy-now hit 6 hours ago)
UPDATE public.lots SET pending_close_at = now() - interval '6 hours' WHERE id = 1006;

-- Set post_close_status for closed lots
UPDATE public.lots SET post_close_status = 'completed' WHERE id = 1002;
UPDATE public.lots SET post_close_status = 'paid' WHERE id = 1005;

-- Advance the lots identity sequence past the seeded values
SELECT setval(pg_get_serial_sequence('public.lots', 'id'), 1007);

-- ---------------------------------------------------------------------------
-- 7. Bids (10 total, on active lots only)
-- ---------------------------------------------------------------------------

-- Disable validation trigger for historical seed data (bids are inserted in
-- ascending order but lots already have current_price pre-set).
-- Also disable the AFTER INSERT trigger so it doesn't overwrite pre-set lot values.
ALTER TABLE public.bids DISABLE TRIGGER trg_validate_bid;
ALTER TABLE public.bids DISABLE TRIGGER trg_update_lot_on_bid;

INSERT INTO public.bids (id, lot_id, bidder_id, amount, created_at) VALUES
  -- Bids on Bob's Angus Bull (lot 1000, active, starting 2500, current 3200)
  ('e1111111-1111-1111-1111-111111111111', 1000, 102, 2600.00, now() - interval '47 hours'),
  ('e2222222-2222-2222-2222-222222222222', 1000, 103, 2800.00, now() - interval '44 hours'),
  ('e3333333-3333-3333-3333-333333333333', 1000, 102, 3000.00, now() - interval '40 hours'),
  ('e4444444-4444-4444-4444-444444444444', 1000, 103, 3200.00, now() - interval '36 hours'),

  -- Bids on Sue's Border Collies (lot 1003, active, starting 1800, current 2400)
  ('e5555555-5555-5555-5555-555555555555', 1003, 102, 1900.00, now() - interval '23 hours'),
  ('e6666666-6666-6666-6666-666666666666', 1003, 103, 2000.00, now() - interval '20 hours'),
  ('e7777777-7777-7777-7777-777777777777', 1003, 102, 2100.00, now() - interval '17 hours'),
  ('e8888888-8888-8888-8888-888888888888', 1003, 103, 2200.00, now() - interval '14 hours'),
  ('e9999999-9999-9999-9999-999999999999', 1003, 102, 2300.00, now() - interval '10 hours'),
  ('eaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1003, 103, 2400.00, now() - interval '6 hours'),

  -- Bid on Jim's Black Baldy Steers (lot 1006, pending_close — buy-now hit)
  ('ebbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 1006, 102, 18000.00, now() - interval '6 hours');

-- Re-enable triggers for normal operation
ALTER TABLE public.bids ENABLE TRIGGER trg_validate_bid;
ALTER TABLE public.bids ENABLE TRIGGER trg_update_lot_on_bid;

-- ---------------------------------------------------------------------------
-- 8. Badges
-- ---------------------------------------------------------------------------
INSERT INTO public.badges (name, image_url) VALUES
  ('Age Source Verified', '/badges/age-source-verified.svg'),
  ('Bangs Vacc', '/badges/bangs-vacc.svg'),
  ('F1 Certified', '/badges/f1-certified.svg'),
  ('Golden Certified', '/badges/golden-certified.svg'),
  ('Home Raised', '/badges/home-raised.svg'),
  ('Pregnancy AI', '/badges/pregnancy-ai.svg'),
  ('Registered', '/badges/registered.svg'),
  ('SCA Health Verified', '/badges/sca-health-verified.svg');

-- ---------------------------------------------------------------------------
-- 9. Lot-Badge assignments
-- ---------------------------------------------------------------------------
INSERT INTO public.lot_badges (lot_id, badge_id) VALUES
  (1000, 1),
  (1000, 7),
  (1001, 2),
  (1001, 3),
  (1004, 4),
  (1004, 8);

-- ---------------------------------------------------------------------------
-- 10. Media Links
-- ---------------------------------------------------------------------------
-- No seed media — upload images through the app so they exist in Supabase Storage.

-- ---------------------------------------------------------------------------
-- 11. Vaccines lookup table
-- ---------------------------------------------------------------------------
INSERT INTO public.vaccines (id, name) VALUES
  ('aa111111-1111-1111-1111-111111111111', 'Blackleg 7-Way'),
  ('aa222222-2222-2222-2222-222222222222', 'IBR/BVD Modified Live'),
  ('aa333333-3333-3333-3333-333333333333', 'Brucellosis (Bangs)');

-- ---------------------------------------------------------------------------
-- 12. Lot Vaccinations
-- ---------------------------------------------------------------------------
INSERT INTO public.lot_vaccinations (id, lot_id, vaccine_id, date_administered) VALUES
  ('f1111111-1111-1111-1111-111111111111', 1000, 'aa111111-1111-1111-1111-111111111111', '2025-11-15'),
  ('f2222222-2222-2222-2222-222222222222', 1000, 'aa222222-2222-2222-2222-222222222222', '2025-12-01'),
  ('f3333333-3333-3333-3333-333333333333', 1001, 'aa333333-3333-3333-3333-333333333333', '2025-10-20');

-- ---------------------------------------------------------------------------
-- 13. Lot Vaccines (toggle associations for lot edit form)
-- ---------------------------------------------------------------------------
INSERT INTO public.lot_vaccines (lot_id, vaccine_id) VALUES
  (1000, 'aa111111-1111-1111-1111-111111111111'),
  (1000, 'aa222222-2222-2222-2222-222222222222'),
  (1001, 'aa333333-3333-3333-3333-333333333333'),
  (1004, 'aa111111-1111-1111-1111-111111111111');
