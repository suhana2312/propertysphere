-- PropertySphere PostgreSQL Schema Migration 001
-- Enables UUID generation and GiST exclusion constraints for lease non-overlap
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(64) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1. Identity & RBAC
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE roles (
  id SMALLSERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE CHECK (
    name IN ('owner', 'broker', 'prospective_tenant', 'active_tenant', 'facility_manager', 'admin')
  ),
  description TEXT NOT NULL
);

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  family_id UUID NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  replaced_by_token_id UUID REFERENCES refresh_tokens(id),
  created_ip INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_refresh_tokens_user_active ON refresh_tokens(user_id) WHERE revoked_at IS NULL;

-- 2. Properties, Ownership & Assignments
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  property_type VARCHAR(40) NOT NULL CHECK (property_type IN ('apartment', 'villa', 'townhouse', 'commercial', 'studio_complex')),
  description TEXT NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  locality VARCHAR(120) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  estimated_valuation NUMERIC(14,2) NOT NULL CHECK (estimated_valuation > 0),
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  moderation_status VARCHAR(30) NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'flagged', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_properties_city_locality ON properties(city, locality);
CREATE INDEX idx_properties_geo ON properties(latitude, longitude);

CREATE TABLE property_ownership (
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  ownership_pct NUMERIC(5,2) NOT NULL DEFAULT 100.00 CHECK (ownership_pct > 0 AND ownership_pct <= 100),
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (property_id, owner_id)
);

CREATE TABLE broker_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  broker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_by UUID NOT NULL REFERENCES users(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (property_id, broker_id)
);
CREATE INDEX idx_broker_assignments_broker ON broker_assignments(broker_id) WHERE is_active = TRUE;

CREATE TABLE facility_manager_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  facility_manager_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_by UUID NOT NULL REFERENCES users(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (property_id, facility_manager_id)
);

-- 3. Units & Listings
CREATE TABLE units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  unit_number VARCHAR(40) NOT NULL,
  floor_number INTEGER NOT NULL DEFAULT 0,
  bedrooms SMALLINT NOT NULL CHECK (bedrooms >= 0),
  bathrooms NUMERIC(3,1) NOT NULL CHECK (bathrooms >= 0),
  area_sqft INTEGER NOT NULL CHECK (area_sqft > 0),
  furnishing_status VARCHAR(30) NOT NULL CHECK (furnishing_status IN ('unfurnished', 'semi_furnished', 'fully_furnished')),
  monthly_rent NUMERIC(12,2) NOT NULL CHECK (monthly_rent > 0),
  security_deposit NUMERIC(12,2) NOT NULL CHECK (security_deposit >= 0),
  availability_status VARCHAR(30) NOT NULL DEFAULT 'available' CHECK (
    availability_status IN ('available', 'occupied', 'maintenance_hold', 'unavailable')
  ),
  is_eligible_for_occupancy BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (property_id, unit_number)
);
CREATE INDEX idx_units_property_status ON units(property_id, availability_status);

CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  asking_rent NUMERIC(12,2) NOT NULL CHECK (asking_rent > 0),
  asking_deposit NUMERIC(12,2) NOT NULL CHECK (asking_deposit >= 0),
  available_from DATE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'paused', 'leased', 'archived')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_listings_status_rent ON listings(status, asking_rent);

CREATE TABLE listing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  previous_status VARCHAR(30),
  new_status VARCHAR(30) NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id),
  reason TEXT,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE saved_favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, listing_id)
);

-- 4. Inquiries & Site Visits
CREATE TABLE inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  prospective_tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_broker_id UUID REFERENCES users(id),
  message TEXT NOT NULL,
  preferred_move_in DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'contacted', 'visit_scheduled', 'converted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_inquiries_broker_status ON inquiries(assigned_broker_id, status);

CREATE TABLE site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_id UUID REFERENCES inquiries(id) ON DELETE SET NULL,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  prospective_tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  broker_id UUID REFERENCES users(id),
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'requested' CHECK (
    status IN ('requested', 'scheduled', 'completed', 'cancelled', 'no_show')
  ),
  outcome_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (scheduled_end > scheduled_start)
);

-- 5. Applications & History
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
  unit_id UUID NOT NULL REFERENCES units(id) ON DELETE RESTRICT,
  applicant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  broker_id UUID REFERENCES users(id),
  proposed_start_date DATE NOT NULL,
  proposed_end_date DATE NOT NULL,
  monthly_income NUMERIC(12,2) NOT NULL CHECK (monthly_income >= 0),
  employment_summary TEXT NOT NULL,
  occupants_count SMALLINT NOT NULL DEFAULT 1 CHECK (occupants_count >= 1),
  notes TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn', 'expired')
  ),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  decision_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (proposed_end_date > proposed_start_date)
);
-- Prevent duplicate active applications from the same applicant for the same unit
CREATE UNIQUE INDEX idx_unique_active_application_per_unit
  ON applications(unit_id, applicant_id)
  WHERE status IN ('submitted', 'under_review', 'approved');

CREATE TABLE application_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  from_status VARCHAR(30),
  to_status VARCHAR(30) NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id),
  comment TEXT,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Leases, Occupants & Renewals (CAPSTONE EXCLUSION CONSTRAINT)
CREATE TABLE leases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES units(id) ON DELETE RESTRICT,
  application_id UUID UNIQUE REFERENCES applications(id) ON DELETE RESTRICT,
  tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL, -- Exclusive end date [start_date, end_date)
  monthly_rent NUMERIC(12,2) NOT NULL CHECK (monthly_rent > 0),
  security_deposit_amount NUMERIC(12,2) NOT NULL CHECK (security_deposit_amount >= 0),
  billing_day SMALLINT NOT NULL DEFAULT 1 CHECK (billing_day BETWEEN 1 AND 28),
  status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'pending_approval', 'pending_contract', 'ready_for_activation', 'active', 'expired', 'terminated')
  ),
  contract_status VARCHAR(30) NOT NULL DEFAULT 'not_started' CHECK (
    contract_status IN ('not_started', 'sent_sandbox', 'signed_sandbox', 'voided')
  ),
  esign_envelope_id VARCHAR(120),
  activated_at TIMESTAMPTZ,
  terminated_at TIMESTAMPTZ,
  termination_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date),
  -- CRITICAL CAPSTONE: A unit cannot have overlapping active or ready_for_activation leases
  CONSTRAINT no_overlapping_active_leases EXCLUDE USING gist (
    unit_id WITH =,
    daterange(start_date, end_date, '[)') WITH &&
  ) WHERE (status IN ('ready_for_activation', 'active'))
);
CREATE INDEX idx_leases_unit_status ON leases(unit_id, status);
CREATE INDEX idx_leases_tenant ON leases(tenant_id);

CREATE TABLE lease_occupants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  relationship VARCHAR(60) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE lease_renewals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES users(id),
  proposed_end_date DATE NOT NULL,
  proposed_monthly_rent NUMERIC(12,2) NOT NULL CHECK (proposed_monthly_rent > 0),
  status VARCHAR(30) NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'rejected', 'cancelled')),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Rent Schedules, Payments & Deposits
CREATE TABLE rent_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  due_date DATE NOT NULL,
  amount_due NUMERIC(12,2) NOT NULL CHECK (amount_due > 0),
  amount_paid NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (amount_paid >= 0 AND amount_paid <= amount_due),
  status VARCHAR(30) NOT NULL DEFAULT 'upcoming' CHECK (
    status IN ('upcoming', 'due', 'partially_paid', 'paid', 'overdue', 'cancelled', 'adjusted')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (lease_id, period_start)
);
CREATE INDEX idx_rent_schedules_due ON rent_schedules(due_date, status);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE RESTRICT,
  payer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  payment_type VARCHAR(30) NOT NULL CHECK (payment_type IN ('rent', 'deposit')),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  provider VARCHAR(40) NOT NULL DEFAULT 'sandbox_pay',
  provider_session_id VARCHAR(120) UNIQUE,
  provider_payment_id VARCHAR(120) UNIQUE,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  receipt_number VARCHAR(60) UNIQUE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE payment_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  rent_schedule_id UUID NOT NULL REFERENCES rent_schedules(id) ON DELETE RESTRICT,
  allocated_amount NUMERIC(12,2) NOT NULL CHECK (allocated_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (payment_id, rent_schedule_id)
);

CREATE TABLE deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL UNIQUE REFERENCES leases(id) ON DELETE CASCADE,
  amount_due NUMERIC(12,2) NOT NULL CHECK (amount_due >= 0),
  amount_held NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (amount_held >= 0),
  amount_deducted NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (amount_deducted >= 0),
  amount_refunded NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (amount_refunded >= 0),
  status VARCHAR(30) NOT NULL DEFAULT 'due' CHECK (
    status IN ('due', 'held', 'partially_refunded', 'refunded', 'forfeited')
  ),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE deposit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deposit_id UUID NOT NULL REFERENCES deposits(id) ON DELETE CASCADE,
  tx_type VARCHAR(30) NOT NULL CHECK (tx_type IN ('collection', 'deduction', 'refund_initiated', 'refund_completed')),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  reason TEXT NOT NULL,
  recorded_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Maintenance Management
CREATE TABLE maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  unit_id UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  lease_id UUID REFERENCES leases(id) ON DELETE SET NULL,
  reported_by UUID NOT NULL REFERENCES users(id),
  category VARCHAR(60) NOT NULL CHECK (category IN ('plumbing', 'electrical', 'hvac', 'appliance', 'structural', 'pest', 'other')),
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  urgency VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (urgency IN ('low', 'medium', 'high', 'emergency')),
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  status VARCHAR(30) NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('submitted', 'assigned', 'in_progress', 'awaiting_confirmation', 'resolved', 'closed', 'reopened')
  ),
  target_date DATE,
  estimated_cost NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (estimated_cost >= 0),
  actual_cost NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (actual_cost >= 0),
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ
);
CREATE INDEX idx_maintenance_property_status ON maintenance_requests(property_id, status);

CREATE TABLE maintenance_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_request_id UUID NOT NULL REFERENCES maintenance_requests(id) ON DELETE CASCADE,
  assigned_to UUID NOT NULL REFERENCES users(id),
  assigned_by UUID NOT NULL REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_current BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE maintenance_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_request_id UUID NOT NULL REFERENCES maintenance_requests(id) ON DELETE CASCADE,
  from_status VARCHAR(30),
  to_status VARCHAR(30) NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id),
  notes TEXT,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Documents & Access Control
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES users(id),
  entity_type VARCHAR(40) NOT NULL CHECK (entity_type IN ('property', 'application', 'lease', 'maintenance', 'payment')),
  entity_id UUID NOT NULL,
  doc_category VARCHAR(40) NOT NULL CHECK (doc_category IN ('property_image', 'application_attachment', 'lease_contract', 'maintenance_photo', 'payment_receipt')),
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size > 0),
  storage_key TEXT NOT NULL UNIQUE,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE document_permissions (
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  can_view BOOLEAN NOT NULL DEFAULT TRUE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (document_id, user_id)
);

-- 10. Notifications, Audit, Integrations, Idempotency & Failed Jobs
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR(20) NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'email_sandbox')),
  event_type VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id),
  actor_role VARCHAR(40),
  request_id UUID,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

CREATE TABLE integration_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider VARCHAR(40) NOT NULL,
  external_event_id VARCHAR(160) NOT NULL,
  event_type VARCHAR(80) NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'failed', 'ignored_duplicate')),
  error_message TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  UNIQUE (provider, external_event_id)
);

CREATE TABLE idempotency_records (
  idempotency_key VARCHAR(120) NOT NULL,
  user_id UUID REFERENCES users(id),
  route VARCHAR(160) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  response_status INTEGER NOT NULL,
  response_body JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (idempotency_key, route)
);

CREATE TABLE failed_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_name VARCHAR(80) NOT NULL,
  job_name VARCHAR(120) NOT NULL,
  job_id VARCHAR(120) NOT NULL,
  payload JSONB NOT NULL,
  error_message TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(30) NOT NULL DEFAULT 'failed' CHECK (status IN ('failed', 'requeued', 'resolved')),
  failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

INSERT INTO schema_migrations(version) VALUES ('001_initial_schema') ON CONFLICT DO NOTHING;
