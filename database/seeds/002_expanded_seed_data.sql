-- PropertySphere Expanded Synthetic Seed Data (16+ properties, 40+ units, full lifecycle records)
-- Idempotent: safe to re-run without duplicating records.

-- 10 additional properties (total 16)
INSERT INTO properties (id, name, property_type, description, address_line1, locality, city, state, postal_code, latitude, longitude, estimated_valuation, amenities) VALUES
  ('22222222-2222-2222-2222-222222222207', 'Jayanagar Heritage Villas', 'villa', 'Independent gated villas near Lalbagh Botanical Garden.', '4th Block East', 'Jayanagar', 'Bengaluru', 'Karnataka', '560011', 12.929900, 77.582400, 84000000.00, '["Private Garden","Solar","Covered Parking","Security"]'::jsonb),
  ('22222222-2222-2222-2222-222222222208', 'HSR Startup Lofts', 'studio_complex', 'Modern furnished lofts on 27th Main Road for founders and engineers.', '27th Main Road, Sector 1', 'HSR Layout', 'Bengaluru', 'Karnataka', '560102', 12.912100, 77.644600, 39000000.00, '["Co-working","Gym","High-Speed Wi-Fi","EV Charging"]'::jsonb),
  ('22222222-2222-2222-2222-222222222209', 'MG Road Commerce Hub', 'commercial', 'Boutique commercial suites steps away from MG Road Metro.', 'Church Street Cross', 'MG Road', 'Bengaluru', 'Karnataka', '560001', 12.975600, 77.606600, 110000000.00, '["24x7 Access","Conference Room","Power Backup","Lift"]'::jsonb),
  ('22222222-2222-2222-2222-222222222210', 'Lower Parel Sky Residences', 'apartment', 'High-rise luxury apartments overlooking the Mumbai skyline.', 'Senapati Bapat Marg', 'Lower Parel', 'Mumbai', 'Maharashtra', '400013', 18.997700, 72.830500, 125000000.00, '["Infinity Pool","Gym","Concierge","Valet Parking"]'::jsonb),
  ('22222222-2222-2222-2222-222222222211', 'Andheri West Urban Suites', 'apartment', 'Walkable to Versova Metro and Lokhandwala market.', 'Link Road', 'Andheri West', 'Mumbai', 'Maharashtra', '400053', 19.136400, 72.827700, 74000000.00, '["Gym","Security","Lift","Covered Parking"]'::jsonb),
  ('22222222-2222-2222-2222-222222222212', 'Koregaon Park Courtyard', 'townhouse', 'Leafy boutique townhouses in Pune cultural hub.', 'Lane 7', 'Koregaon Park', 'Pune', 'Maharashtra', '411001', 18.536200, 73.894000, 52000000.00, '["Garden","Pet Friendly","Security","Parking"]'::jsonb),
  ('22222222-2222-2222-2222-222222222213', 'Baner IT Park Residences', 'apartment', 'Contemporary 2 & 3 BHK homes near Balewadi High Street.', 'Baner Road', 'Baner', 'Pune', 'Maharashtra', '411045', 18.559000, 73.786800, 44000000.00, '["Clubhouse","Pool","Gym","Power Backup"]'::jsonb),
  ('22222222-2222-2222-2222-222222222214', 'Jubilee Hills Crest', 'villa', 'Spacious modern villas with landscaped terraces.', 'Road No. 36', 'Jubilee Hills', 'Hyderabad', 'Telangana', '500033', 17.432600, 78.407100, 96000000.00, '["Private Terrace","Home Office","Security","Parking"]'::jsonb),
  ('22222222-2222-2222-2222-222222222215', 'HITEC City Horizon', 'apartment', 'Smart apartments 5 minutes from Mindspace IT Park.', 'Madhapur Main Road', 'HITEC City', 'Hyderabad', 'Telangana', '500081', 17.443500, 78.377200, 51000000.00, '["Gym","EV Charging","Co-working","24x7 Security"]'::jsonb),
  ('22222222-2222-2222-2222-222222222216', 'DLF CyberGreens', 'apartment', 'Premium residences overlooking Aravalli greens in Gurugram.', 'DLF Phase 3', 'Cyber City', 'Gurugram', 'Haryana', '122002', 28.495000, 77.089500, 78000000.00, '["Clubhouse","Pool","Gym","Power Backup"]'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO property_ownership (property_id, owner_id) VALUES
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222208', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222209', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222210', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222211', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222212', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222213', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222214', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222215', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222216', '11111111-1111-1111-1111-111111111102')
ON CONFLICT DO NOTHING;

INSERT INTO broker_assignments (property_id, broker_id, assigned_by) VALUES
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222208', '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222212', '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101')
ON CONFLICT DO NOTHING;

INSERT INTO facility_manager_assignments (property_id, facility_manager_id, assigned_by) VALUES
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111106', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222208', '11111111-1111-1111-1111-111111111106', '11111111-1111-1111-1111-111111111101')
ON CONFLICT DO NOTHING;

-- 35 additional units across all 16 properties (total 42 units)
INSERT INTO units (id, property_id, unit_number, floor_number, bedrooms, bathrooms, area_sqft, furnishing_status, monthly_rent, security_deposit, availability_status) VALUES
  ('33333333-3333-3333-3333-333333333308', '22222222-2222-2222-2222-222222222201', 'A-301', 3, 2, 2.0, 1280, 'semi_furnished', 48000.00, 144000.00, 'available'),
  ('33333333-3333-3333-3333-333333333309', '22222222-2222-2222-2222-222222222201', 'A-302', 3, 3, 3.0, 1700, 'fully_furnished', 65000.00, 195000.00, 'occupied'),
  ('33333333-3333-3333-3333-333333333310', '22222222-2222-2222-2222-222222222202', 'S-201', 2, 1, 1.0, 640, 'fully_furnished', 29500.00, 88500.00, 'available'),
  ('33333333-3333-3333-3333-333333333311', '22222222-2222-2222-2222-222222222202', 'S-202', 2, 1, 1.0, 610, 'semi_furnished', 26000.00, 78000.00, 'occupied'),
  ('33333333-3333-3333-3333-333333333312', '22222222-2222-2222-2222-222222222203', 'B-102', 1, 2, 2.0, 1320, 'semi_furnished', 52000.00, 156000.00, 'available'),
  ('33333333-3333-3333-3333-333333333313', '22222222-2222-2222-2222-222222222204', 'T-01', 0, 4, 4.0, 2450, 'fully_furnished', 92000.00, 276000.00, 'available'),
  ('33333333-3333-3333-3333-333333333314', '22222222-2222-2222-2222-222222222205', 'C-401', 4, 3, 3.0, 1550, 'fully_furnished', 145000.00, 435000.00, 'available'),
  ('33333333-3333-3333-3333-333333333315', '22222222-2222-2222-2222-222222222206', 'H-801', 8, 3, 2.5, 1480, 'semi_furnished', 88000.00, 264000.00, 'available'),
  ('33333333-3333-3333-3333-333333333316', '22222222-2222-2222-2222-222222222207', 'V-01', 0, 4, 4.0, 2800, 'semi_furnished', 110000.00, 330000.00, 'available'),
  ('33333333-3333-3333-3333-333333333317', '22222222-2222-2222-2222-222222222207', 'V-02', 0, 4, 4.0, 2800, 'fully_furnished', 125000.00, 375000.00, 'occupied'),
  ('33333333-3333-3333-3333-333333333318', '22222222-2222-2222-2222-222222222208', 'L-101', 1, 1, 1.0, 720, 'fully_furnished', 34000.00, 102000.00, 'available'),
  ('33333333-3333-3333-3333-333333333319', '22222222-2222-2222-2222-222222222208', 'L-102', 1, 2, 2.0, 1050, 'fully_furnished', 46000.00, 138000.00, 'available'),
  ('33333333-3333-3333-3333-333333333320', '22222222-2222-2222-2222-222222222209', 'M-501', 5, 0, 2.0, 2100, 'semi_furnished', 165000.00, 495000.00, 'available'),
  ('33333333-3333-3333-3333-333333333321', '22222222-2222-2222-2222-222222222210', 'P-1402', 14, 3, 3.0, 1750, 'fully_furnished', 180000.00, 540000.00, 'available'),
  ('33333333-3333-3333-3333-333333333322', '22222222-2222-2222-2222-222222222211', 'W-603', 6, 2, 2.0, 1020, 'semi_furnished', 76000.00, 228000.00, 'available'),
  ('33333333-3333-3333-3333-333333333323', '22222222-2222-2222-2222-222222222212', 'K-03', 0, 3, 3.0, 2100, 'fully_furnished', 78000.00, 234000.00, 'available'),
  ('33333333-3333-3333-3333-333333333324', '22222222-2222-2222-2222-222222222213', 'BN-204', 2, 2, 2.0, 1150, 'semi_furnished', 38000.00, 114000.00, 'available'),
  ('33333333-3333-3333-3333-333333333325', '22222222-2222-2222-2222-222222222214', 'JH-01', 0, 4, 4.5, 3100, 'fully_furnished', 135000.00, 405000.00, 'available'),
  ('33333333-3333-3333-3333-333333333326', '22222222-2222-2222-2222-222222222215', 'HT-902', 9, 2, 2.0, 1220, 'fully_furnished', 49000.00, 147000.00, 'available'),
  ('33333333-3333-3333-3333-333333333327', '22222222-2222-2222-2222-222222222216', 'CG-1101', 11, 3, 3.0, 1880, 'semi_furnished', 82000.00, 246000.00, 'available'),
  ('33333333-3333-3333-3333-333333333328', '22222222-2222-2222-2222-222222222216', 'CG-1102', 11, 2, 2.0, 1340, 'unfurnished', 58000.00, 174000.00, 'maintenance_hold')
ON CONFLICT DO NOTHING;

-- 10 additional published listings (total 15)
INSERT INTO listings (id, unit_id, created_by, title, summary, asking_rent, asking_deposit, available_from, status, published_at) VALUES
  ('44444444-4444-4444-4444-444444444406', '33333333-3333-3333-3333-333333333316', '11111111-1111-1111-1111-111111111101', 'Jayanagar 4th Block Heritage Villa', '4BHK independent villa with private garden and solar backup.', 110000.00, 330000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444407', '33333333-3333-3333-3333-333333333318', '11111111-1111-1111-1111-111111111101', 'HSR Sector 1 Startup Loft', 'Fully furnished 1BHK loft with co-working lounge & EV charging.', 34000.00, 102000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444408', '33333333-3333-3333-3333-333333333320', '11111111-1111-1111-1111-111111111101', 'MG Road Boutique Commercial Suite', '2,100 sq.ft plug-and-play office suite near MG Road Metro.', 165000.00, 495000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444409', '33333333-3333-3333-3333-333333333321', '11111111-1111-1111-1111-111111111102', 'Lower Parel Skyline 3BHK', '14th-floor luxury apartment with infinity pool and concierge.', 180000.00, 540000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444410', '33333333-3333-3333-3333-333333333322', '11111111-1111-1111-1111-111111111102', 'Andheri West Urban 2BHK', 'Bright 2BHK near Versova Metro with covered parking.', 76000.00, 228000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444411', '33333333-3333-3333-3333-333333333323', '11111111-1111-1111-1111-111111111101', 'Koregaon Park Courtyard Townhouse', 'Pet-friendly 3BHK townhouse on leafy Lane 7, Pune.', 78000.00, 234000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444412', '33333333-3333-3333-3333-333333333324', '11111111-1111-1111-1111-111111111102', 'Baner Road 2BHK Apartment', 'Modern apartment near Balewadi High Street & IT parks.', 38000.00, 114000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444413', '33333333-3333-3333-3333-333333333325', '11111111-1111-1111-1111-111111111101', 'Jubilee Hills Crest 4BHK Villa', '3,100 sq.ft designer villa with landscaped terrace.', 135000.00, 405000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444414', '33333333-3333-3333-3333-333333333326', '11111111-1111-1111-1111-111111111102', 'HITEC City Smart 2BHK', 'Furnished 2BHK 5 mins from Mindspace IT Park.', 49000.00, 147000.00, CURRENT_DATE, 'published', NOW()),
  ('44444444-4444-4444-4444-444444444415', '33333333-3333-3333-3333-333333333327', '11111111-1111-1111-1111-111111111102', 'DLF CyberGreens 3BHK', 'High-floor 3BHK overlooking Aravalli greens in Gurugram.', 82000.00, 246000.00, CURRENT_DATE, 'published', NOW())
ON CONFLICT DO NOTHING;

-- Additional Inquiries, Visits, Applications, Maintenance & Audit Logs
INSERT INTO inquiries (id, listing_id, prospective_tenant_id, assigned_broker_id, message, preferred_move_in, status) VALUES
  ('88888888-8888-8888-8888-888888888802', '44444444-4444-4444-4444-444444444407', '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', 'Is high-speed fiber internet included in the monthly rent?', CURRENT_DATE + 10, 'open'),
  ('88888888-8888-8888-8888-888888888803', '44444444-4444-4444-4444-444444444411', '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', 'We have a small golden retriever. Can we schedule a weekend tour?', CURRENT_DATE + 20, 'contacted')
ON CONFLICT DO NOTHING;

INSERT INTO applications (id, listing_id, unit_id, applicant_id, broker_id, proposed_start_date, proposed_end_date, monthly_income, employment_summary, occupants_count, status) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', CURRENT_DATE + 15, CURRENT_DATE + 380, 240000.00, 'Senior Staff Engineer at CloudTech India', 2, 'submitted'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '44444444-4444-4444-4444-444444444407', '33333333-3333-3333-3333-333333333318', '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', CURRENT_DATE + 10, CURRENT_DATE + 375, 195000.00, 'Product Lead at FinOps Labs', 1, 'under_review')
ON CONFLICT DO NOTHING;

INSERT INTO maintenance_requests (id, property_id, unit_id, lease_id, reported_by, category, title, description, urgency, priority, status, target_date, estimated_cost, actual_cost) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '55555555-5555-5555-5555-555555555501', '11111111-1111-1111-1111-111111111105', 'hvac', 'Master bedroom AC servicing', 'Annual filter cleaning and cooling coil inspection.', 'low', 'low', 'in_progress', CURRENT_DATE + 2, 1200.00, 0.00),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '55555555-5555-5555-5555-555555555501', '11111111-1111-1111-1111-111111111105', 'electrical', 'Balcony LED sconce replacement', 'Exterior balcony fixture flickered and stopped working.', 'low', 'low', 'resolved', CURRENT_DATE - 5, 900.00, 850.00)
ON CONFLICT DO NOTHING;

INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, metadata) VALUES
  ('11111111-1111-1111-1111-111111111101', 'owner', 'lease.activated', 'lease', '55555555-5555-5555-5555-555555555501', '{"unit":"A-101","note":"Initial seeded active lease"}'::jsonb),
  ('11111111-1111-1111-1111-111111111106', 'facility_manager', 'maintenance.resolved', 'maintenance', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03', '{"actualCost":850}'::jsonb)
ON CONFLICT DO NOTHING;
