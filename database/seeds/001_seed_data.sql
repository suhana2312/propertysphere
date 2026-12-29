-- PropertySphere Synthetic Seed Data (Non-sensitive educational data only)
-- Demo password for all seeded accounts: PropertySphere@2026! (Argon2id/bcrypt placeholder hash replaced by seed runner)

INSERT INTO roles (name, description) VALUES
  ('owner', 'Property owner managing properties, units, leases, and financial analytics'),
  ('broker', 'Licensed broker managing assigned listings, inquiries, visits, and lead pipeline'),
  ('prospective_tenant', 'House hunter searching properties, scheduling visits, and submitting applications'),
  ('active_tenant', 'Current tenant managing active lease, rent payments, deposits, and maintenance'),
  ('facility_manager', 'Facility manager handling maintenance assignments, repairs, and costs'),
  ('admin', 'Platform administrator monitoring operations, audits, and moderation')
ON CONFLICT (name) DO NOTHING;

-- Seed 7 synthetic users across all 6 roles with real pgcrypto bcrypt hashes for 'PropertySphere@2026!'
INSERT INTO users (id, email, password_hash, full_name, phone) VALUES
  ('11111111-1111-1111-1111-111111111101', 'owner.ananya@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Ananya Sharma', '+91-90000-00001'),
  ('11111111-1111-1111-1111-111111111102', 'owner.vikram@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Vikram Nair', '+91-90000-00002'),
  ('11111111-1111-1111-1111-111111111103', 'broker.rohan@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Rohan Mehta', '+91-90000-00003'),
  ('11111111-1111-1111-1111-111111111104', 'prospect.meera@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Meera Iyer', '+91-90000-00004'),
  ('11111111-1111-1111-1111-111111111105', 'tenant.kabir@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Kabir Verma', '+91-90000-00005'),
  ('11111111-1111-1111-1111-111111111106', 'facility.suresh@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Suresh Rao', '+91-90000-00006'),
  ('11111111-1111-1111-1111-111111111107', 'admin.ops@propertysphere.edu', crypt('PropertySphere@2026!', gen_salt('bf', 10)), 'Priya Menon', '+91-90000-00007')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u JOIN roles r ON
  (u.email = 'owner.ananya@propertysphere.edu' AND r.name = 'owner') OR
  (u.email = 'owner.vikram@propertysphere.edu' AND r.name = 'owner') OR
  (u.email = 'broker.rohan@propertysphere.edu' AND r.name = 'broker') OR
  (u.email = 'prospect.meera@propertysphere.edu' AND r.name = 'prospective_tenant') OR
  (u.email = 'tenant.kabir@propertysphere.edu' AND r.name = 'active_tenant') OR
  (u.email = 'facility.suresh@propertysphere.edu' AND r.name = 'facility_manager') OR
  (u.email = 'admin.ops@propertysphere.edu' AND r.name = 'admin')
ON CONFLICT DO NOTHING;

-- Seed 6 representative properties across Bengaluru & Mumbai (expandable via seed.ts to 16+ properties / 48+ units)
INSERT INTO properties (id, name, property_type, description, address_line1, locality, city, state, postal_code, latitude, longitude, estimated_valuation, amenities) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Emerald Heights Residency', 'apartment', 'Modern residential tower near Indiranagar Metro with solar backup and EV charging.', '100 Feet Road, HAL 2nd Stage', 'Indiranagar', 'Bengaluru', 'Karnataka', '560038', 12.978369, 77.640836, 48000000.00, '["Gym","EV Charging","24x7 Security","Power Backup","Lift"]'::jsonb),
  ('22222222-2222-2222-2222-222222222202', 'Lakeside Crest Suites', 'studio_complex', 'Boutique co-living & studio apartments overlooking Ulsoor Lake.', 'Kensington Road', 'Ulsoor', 'Bengaluru', 'Karnataka', '560008', 12.981713, 77.628561, 32000000.00, '["Co-working Lounge","Wi-Fi","Laundry","Security"]'::jsonb),
  ('22222222-2222-2222-2222-222222222203', 'Koramangala Parkview', 'apartment', 'Spacious family apartments adjacent to 4th Block parks and cafes.', '80 Feet Road, 4th Block', 'Koramangala', 'Bengaluru', 'Karnataka', '560034', 12.935193, 77.624481, 55000000.00, '["Clubhouse","Swimming Pool","Covered Parking","Security"]'::jsonb),
  ('22222222-2222-2222-2222-222222222204', 'Whitefield Tech Enclave', 'townhouse', 'Quiet gated townhouses 10 minutes from ITPL.', 'ITPL Main Road', 'Whitefield', 'Bengaluru', 'Karnataka', '560066', 12.969820, 77.749972, 61000000.00, '["Garden","Parking","Security","Power Backup"]'::jsonb),
  ('22222222-2222-2222-2222-222222222205', 'Bandra Bayfront Residences', 'apartment', 'Sea-breeze apartments along Carter Road promenade.', 'Carter Road', 'Bandra West', 'Mumbai', 'Maharashtra', '400050', 19.060692, 72.823532, 92000000.00, '["Sea View","Gym","Concierge","Covered Parking"]'::jsonb),
  ('22222222-2222-2222-2222-222222222206', 'Powai Horizon Towers', 'apartment', 'High-rise residences near Powai Lake and Hiranandani Gardens.', 'Central Avenue', 'Powai', 'Mumbai', 'Maharashtra', '400076', 19.117644, 72.906019, 68000000.00, '["Pool","Gym","Kids Play Area","Security"]'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO property_ownership (property_id, owner_id) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111102')
ON CONFLICT DO NOTHING;

INSERT INTO broker_assignments (property_id, broker_id, assigned_by) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101')
ON CONFLICT DO NOTHING;

INSERT INTO facility_manager_assignments (property_id, facility_manager_id, assigned_by) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111106', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111106', '11111111-1111-1111-1111-111111111101')
ON CONFLICT DO NOTHING;

-- Units
INSERT INTO units (id, property_id, unit_number, floor_number, bedrooms, bathrooms, area_sqft, furnishing_status, monthly_rent, security_deposit, availability_status) VALUES
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', 'A-101', 1, 2, 2.0, 1250, 'semi_furnished', 45000.00, 135000.00, 'occupied'),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', 'A-202', 2, 3, 2.5, 1650, 'fully_furnished', 62000.00, 186000.00, 'available'),
  ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222202', 'S-104', 1, 1, 1.0, 620, 'fully_furnished', 28000.00, 84000.00, 'available'),
  ('33333333-3333-3333-3333-333333333304', '22222222-2222-2222-2222-222222222203', 'B-301', 3, 3, 3.0, 1850, 'semi_furnished', 68000.00, 204000.00, 'available'),
  ('33333333-3333-3333-3333-333333333305', '22222222-2222-2222-2222-222222222204', 'T-02', 0, 4, 4.0, 2400, 'unfurnished', 85000.00, 255000.00, 'maintenance_hold'),
  ('33333333-3333-3333-3333-333333333306', '22222222-2222-2222-2222-222222222205', 'C-702', 7, 2, 2.0, 1180, 'fully_furnished', 115000.00, 345000.00, 'available'),
  ('33333333-3333-3333-3333-333333333307', '22222222-2222-2222-2222-222222222206', 'H-504', 5, 2, 2.0, 1100, 'semi_furnished', 72000.00, 216000.00, 'available')
ON CONFLICT DO NOTHING;

-- Listings
INSERT INTO listings (id, unit_id, created_by, title, summary, asking_rent, asking_deposit, available_from, status, published_at) VALUES
  ('44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111101', 'Sunlit 3BHK in Indiranagar 100ft Rd', 'Fully furnished corner 3BHK with balcony, modular kitchen, and EV bay.', 62000.00, 186000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444402', '33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111101', 'Lake-Facing Studio Suite at Ulsoor', 'Ideal for tech professionals; includes high-speed Wi-Fi and housekeeping.', 28000.00, 84000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444403', '33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111101', 'Koramangala 4th Block Parkview 3BHK', 'Quiet tree-lined street, clubhouse access, 2 covered parking slots.', 68000.00, 204000.00, CURRENT_DATE + 7, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444404', '33333333-3333-3333-3333-333333333306', '11111111-1111-1111-1111-111111111102', 'Carter Road Sea-View 2BHK', 'Designer interiors overlooking the Arabian Sea promenade.', 115000.00, 345000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444405', '33333333-3333-3333-3333-333333333307', '11111111-1111-1111-1111-111111111102', 'Powai Horizon 2BHK with Lake View', 'Walkable to Hiranandani business park and Powai Lake.', 72000.00, 216000.00, CURRENT_DATE, 'published', NOW())
ON CONFLICT DO NOTHING;

-- Active Lease for Kabir on A-101
INSERT INTO leases (id, unit_id, tenant_id, owner_id, start_date, end_date, monthly_rent, security_deposit_amount, status, contract_status, esign_envelope_id, activated_at) VALUES
  ('55555555-5555-5555-5555-555555555501', '33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111105', '11111111-1111-1111-1111-111111111101', CURRENT_DATE - 90, CURRENT_DATE + 275, 45000.00, 135000.00, 'active', 'signed_sandbox', 'env_sandbox_001', NOW() - INTERVAL '90 days')
ON CONFLICT DO NOTHING;

INSERT INTO deposits (id, lease_id, amount_due, amount_held, status) VALUES
  ('66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555501', 135000.00, 135000.00, 'held')
ON CONFLICT DO NOTHING;

-- Rent schedules (paid, overdue, upcoming)
INSERT INTO rent_schedules (id, lease_id, period_start, period_end, due_date, amount_due, amount_paid, status) VALUES
  ('77777777-7777-7777-7777-777777777701', '55555555-5555-5555-5555-555555555501', CURRENT_DATE - 90, CURRENT_DATE - 60, CURRENT_DATE - 85, 45000.00, 45000.00, 'paid'),
  ('77777777-7777-7777-7777-777777777702', '55555555-5555-5555-5555-555555555501', CURRENT_DATE - 60, CURRENT_DATE - 30, CURRENT_DATE - 55, 45000.00, 20000.00, 'overdue'),
  ('77777777-7777-7777-7777-777777777703', '55555555-5555-5555-5555-555555555501', CURRENT_DATE - 30, CURRENT_DATE, CURRENT_DATE - 25, 45000.00, 0.00, 'due'),
  ('77777777-7777-7777-7777-777777777704', '55555555-5555-5555-5555-555555555501', CURRENT_DATE, CURRENT_DATE + 30, CURRENT_DATE + 5, 45000.00, 0.00, 'upcoming')
ON CONFLICT DO NOTHING;

-- Inquiry & Site Visit for Prospective Tenant Meera
INSERT INTO inquiries (id, listing_id, prospective_tenant_id, assigned_broker_id, message, preferred_move_in, status) VALUES
  ('88888888-8888-8888-8888-888888888801', '44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', 'Interested in a 12-month lease starting next month. Is EV charging included?', CURRENT_DATE + 15, 'visit_scheduled')
ON CONFLICT DO NOTHING;

INSERT INTO site_visits (id, inquiry_id, listing_id, prospective_tenant_id, broker_id, scheduled_start, scheduled_end, status) VALUES
  ('99999999-9999-9999-9999-999999999901', '88888888-8888-8888-8888-888888888801', '44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 1 hour', 'scheduled')
ON CONFLICT DO NOTHING;

-- Maintenance request
INSERT INTO maintenance_requests (id, property_id, unit_id, lease_id, reported_by, category, title, description, urgency, priority, status, target_date, estimated_cost) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '55555555-5555-5555-5555-555555555501', '11111111-1111-1111-1111-111111111105', 'plumbing', 'Kitchen sink mixer tap slow leak', 'Water drips from the base of the kitchen mixer tap when turned off.', 'medium', 'medium', 'assigned', CURRENT_DATE + 3, 1800.00)
ON CONFLICT DO NOTHING;
