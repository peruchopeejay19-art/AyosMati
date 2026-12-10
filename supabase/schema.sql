-- ============================================================================
-- AYOSMATI: Device Repair Request and Management System
-- File: supabase/schema.sql
-- Description: Normalized 3NF PostgreSQL Schema for Supabase
-- Run Order: 1) schema.sql -> 2) functions.sql -> 3) policies.sql -> 4) seed.sql
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (1:1 extension of auth.users for all roles)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email TEXT NOT NULL UNIQUE,
  phone_number TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'technician', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'pending', 'deactivated')),
  avatar_url TEXT,
  street_address TEXT,
  barangay TEXT,
  city TEXT,
  province TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON public.profiles(account_status);

-- ----------------------------------------------------------------------------
-- 2. TECHNICIAN_PROFILES (3NF separation of technician-only attributes)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.technician_profiles (
  technician_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  employee_code TEXT NOT NULL UNIQUE,
  specialization TEXT NOT NULL DEFAULT 'General Electronics',
  years_experience INTEGER NOT NULL DEFAULT 0 CHECK (years_experience >= 0 AND years_experience <= 60),
  is_available BOOLEAN NOT NULL DEFAULT true,
  working_days TEXT[] NOT NULL DEFAULT ARRAY['Mon','Tue','Wed','Thu','Fri','Sat'],
  work_start_time TIME NOT NULL DEFAULT '08:00:00',
  work_end_time TIME NOT NULL DEFAULT '17:00:00',
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tech_profiles_available ON public.technician_profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_tech_profiles_specialization ON public.technician_profiles(specialization);

-- ----------------------------------------------------------------------------
-- 3. DEVICES (Customer-owned devices registered for repair)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  device_category TEXT NOT NULL CHECK (
    device_category IN ('Smartphone', 'Laptop', 'Desktop', 'Tablet', 'Printer', 'Other Electronics')
  ),
  brand TEXT NOT NULL CHECK (char_length(trim(brand)) >= 1),
  model TEXT NOT NULL CHECK (char_length(trim(model)) >= 1),
  serial_number TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_devices_customer_id ON public.devices(customer_id);
CREATE INDEX IF NOT EXISTS idx_devices_category ON public.devices(device_category);

-- ----------------------------------------------------------------------------
-- 4. SERVICE_TYPES (Repair service catalog managed by Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.service_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name TEXT NOT NULL CHECK (char_length(trim(service_name)) >= 2),
  device_category TEXT NOT NULL CHECK (
    device_category IN ('Smartphone', 'Laptop', 'Desktop', 'Tablet', 'Printer', 'Other Electronics')
  ),
  repair_type TEXT NOT NULL DEFAULT 'Hardware' CHECK (repair_type IN ('Hardware', 'Software', 'Diagnostic', 'Maintenance')),
  description TEXT,
  estimated_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (estimated_price >= 0),
  estimated_duration TEXT DEFAULT '1-2 business days',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (service_name, device_category)
);

CREATE INDEX IF NOT EXISTS idx_service_types_category ON public.service_types(device_category);
CREATE INDEX IF NOT EXISTS idx_service_types_active ON public.service_types(is_active);

-- ----------------------------------------------------------------------------
-- 5. REPAIR_TICKETS (Core repair request entity)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.repair_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE RESTRICT,
  problem_summary TEXT NOT NULL CHECK (char_length(trim(problem_summary)) >= 3),
  problem_description TEXT NOT NULL CHECK (char_length(trim(problem_description)) >= 5),
  service_method TEXT NOT NULL DEFAULT 'Drop-off' CHECK (service_method IN ('Drop-off', 'Technician Visit', 'Pickup & Delivery')),
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (
    status IN ('Pending', 'Approved', 'Assigned', 'Accepted', 'In Progress', 'On Hold', 'Completed', 'Rejected', 'Cancelled')
  ),
  preferred_date DATE,
  additional_instructions TEXT,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  street_address TEXT,
  barangay TEXT,
  city TEXT,
  province TEXT,
  landmark TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  estimated_cost NUMERIC(10, 2) CHECK (estimated_cost IS NULL OR estimated_cost >= 0),
  final_cost NUMERIC(10, 2) CHECK (final_cost IS NULL OR final_cost >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_repair_tickets_customer_id ON public.repair_tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_repair_tickets_status ON public.repair_tickets(status);
CREATE INDEX IF NOT EXISTS idx_repair_tickets_created_at ON public.repair_tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_repair_tickets_request_number ON public.repair_tickets(request_number);

-- ----------------------------------------------------------------------------
-- 6. TICKET_SERVICES (Many-to-Many Junction: repair_tickets <-> service_types)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ticket_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.repair_tickets(id) ON DELETE CASCADE,
  service_type_id UUID NOT NULL REFERENCES public.service_types(id) ON DELETE RESTRICT,
  quoted_price NUMERIC(10, 2) CHECK (quoted_price IS NULL OR quoted_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ticket_id, service_type_id)
);

CREATE INDEX IF NOT EXISTS idx_ticket_services_ticket_id ON public.ticket_services(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_services_service_type_id ON public.ticket_services(service_type_id);

-- ----------------------------------------------------------------------------
-- 7. TICKET_ATTACHMENTS (Uploaded issue photos via Supabase Storage)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ticket_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.repair_tickets(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes INTEGER,
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ticket_attachments_ticket_id ON public.ticket_attachments(ticket_id);

-- ----------------------------------------------------------------------------
-- 8. TECHNICIAN_ASSIGNMENTS (Tracks assignment of tickets to technicians)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.technician_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.repair_tickets(id) ON DELETE CASCADE,
  technician_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assignment_status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    assignment_status IN ('Assigned', 'Accepted', 'Declined', 'Completed', 'Reassigned')
  ),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_tech_assignments_ticket_id ON public.technician_assignments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_tech_assignments_technician_id ON public.technician_assignments(technician_id);

-- ----------------------------------------------------------------------------
-- 9. REPAIR_STATUS_LOGS (Immutable audit trail of status transitions & notes)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.repair_status_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.repair_tickets(id) ON DELETE CASCADE,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_repair_status_logs_ticket_id ON public.repair_status_logs(ticket_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 10. APPOINTMENTS (Scheduled drop-off / technician visit slots)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.repair_tickets(id) ON DELETE CASCADE,
  technician_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  service_method TEXT NOT NULL DEFAULT 'Drop-off' CHECK (service_method IN ('Drop-off', 'Technician Visit', 'Pickup & Delivery')),
  appointment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (
    appointment_status IN ('Pending', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointments_ticket_id ON public.appointments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_appointments_technician ON public.appointments(technician_id);

-- ----------------------------------------------------------------------------
-- 11. NOTIFICATIONS (In-app notifications for Customers, Technicians, Admins)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'Requests' CHECK (
    category IN ('Requests', 'Customers', 'Technicians', 'Appointments', 'System')
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_ticket_id UUID REFERENCES public.repair_tickets(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_id, is_read, created_at DESC);

-- ----------------------------------------------------------------------------
-- 12. CONTACT_MESSAGES (Public website Contact Us inquiries)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 5),
  status TEXT NOT NULL DEFAULT 'Unread' CHECK (status IN ('Unread', 'Read', 'Replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 13. PLATFORM_SETTINGS (Singleton system configuration managed by Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'AYOSMATI',
  tagline TEXT NOT NULL DEFAULT 'Repairs, Refined.',
  support_email TEXT NOT NULL DEFAULT 'support@ayosmati.ph',
  phone_number TEXT NOT NULL DEFAULT '+63 912 345 6789',
  business_address TEXT NOT NULL DEFAULT '123 Rizal Street, Mati City, Davao Oriental',
  operating_hours TEXT NOT NULL DEFAULT 'Mon - Sat: 8:00 AM - 6:00 PM',
  language TEXT NOT NULL DEFAULT 'English (PH)',
  timezone TEXT NOT NULL DEFAULT 'Asia/Manila (UTC+8)',
  date_format TEXT NOT NULL DEFAULT 'MMM DD, YYYY',
  currency TEXT NOT NULL DEFAULT 'PHP (₱)',
  notify_new_request BOOLEAN NOT NULL DEFAULT true,
  notify_status_update BOOLEAN NOT NULL DEFAULT true,
  notify_technician_signup BOOLEAN NOT NULL DEFAULT true,
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 14. SYSTEM_ACTIVITY_LOGS (Admin audit trail of platform events & actions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.system_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT,
  actor_role TEXT DEFAULT 'system',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (
    entity_type IN ('ticket', 'user', 'service', 'appointment', 'settings', 'auth')
  ),
  entity_id TEXT,
  description TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (
    severity IN ('info', 'success', 'warning', 'critical')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.system_activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity_type ON public.system_activity_logs(entity_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_severity ON public.system_activity_logs(severity);

-- ----------------------------------------------------------------------------
-- STORAGE BUCKETS (Supabase Storage for device photos & profile avatars)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('repair-attachments', 'repair-attachments', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;
