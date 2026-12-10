-- ============================================================================
-- AYOSMATI: Device Repair Request and Management System
-- File: supabase/seed.sql
-- Description: Initial Catalog, Platform Settings & Sample Data Seeder
-- Run Order: 4 (after schema.sql, functions.sql, policies.sql)
-- ============================================================================

-- 1. Default Platform Settings (Singleton row id = 1)
INSERT INTO public.platform_settings (
  id,
  business_name,
  tagline,
  support_email,
  phone_number,
  business_address,
  operating_hours,
  language,
  timezone,
  date_format,
  currency,
  notify_new_request,
  notify_status_update,
  notify_technician_signup,
  maintenance_mode
)
VALUES (
  1,
  'AYOSMATI',
  'Repairs, Refined.',
  'support@ayosmati.ph',
  '+63 912 345 6789',
  '123 Rizal Street, Mati City, Davao Oriental',
  'Mon - Sat: 8:00 AM - 6:00 PM',
  'English (PH)',
  'Asia/Manila (UTC+8)',
  'MMM DD, YYYY',
  'PHP (₱)',
  true,
  true,
  true,
  false
)
ON CONFLICT (id) DO NOTHING;

-- 2. Service Types Catalog (All 6 Device Categories matching AYOSMATI UI)
INSERT INTO public.service_types (service_name, device_category, repair_type, description, estimated_price, estimated_duration, is_active)
VALUES
  -- Smartphones
  ('Screen Replacement', 'Smartphone', 'Hardware', 'Cracked, shattered, or unresponsive OLED/LCD display replacement with genuine-grade glass.', 2500.00, '2-4 hours', true),
  ('Battery Replacement', 'Smartphone', 'Hardware', 'Replace degraded or swollen batteries to restore full-day battery health.', 1200.00, '1-2 hours', true),
  ('Charging Port Repair', 'Smartphone', 'Hardware', 'Fix loose USB-C/Lightning ports, slow charging, or charging IC board faults.', 950.00, '2-3 hours', true),
  ('Water Damage Recovery', 'Smartphone', 'Diagnostic', 'Ultrasonic motherboard cleaning, corrosion removal, and micro-soldering diagnostics.', 1800.00, '1-3 business days', true),
  ('Camera & Lens Repair', 'Smartphone', 'Hardware', 'Replace blurry, cracked, or non-focusing front and rear camera modules.', 1500.00, '2-3 hours', true),
  ('Software & OS Restore', 'Smartphone', 'Software', 'Resolve boot loops, firmware corruption, and system crashes safely.', 700.00, '1-2 hours', true),

  -- Laptops
  ('Laptop Screen Replacement', 'Laptop', 'Hardware', 'Replace flickering, dead-pixel, or cracked IPS/LED laptop display panels.', 4500.00, '1-2 business days', true),
  ('Keyboard & Trackpad Repair', 'Laptop', 'Hardware', 'Replace unresponsive keys, liquid-damaged keyboards, or faulty trackpads.', 1800.00, '1 business day', true),
  ('Thermal Cleaning & Repaste', 'Laptop', 'Maintenance', 'Deep fan cleaning and premium thermal paste application to stop overheating.', 900.00, '2-3 hours', true),
  ('SSD & RAM Upgrade', 'Laptop', 'Hardware', 'High-speed NVMe SSD migration and memory expansion with OS cloning.', 1200.00, '2-4 hours', true),
  ('Motherboard Micro-Soldering', 'Laptop', 'Hardware', 'Component-level diagnosis for no-power, short circuits, and GPU/CPU rail faults.', 3500.00, '2-5 business days', true),
  ('OS Reinstallation & Malware Removal', 'Laptop', 'Software', 'Clean Windows/macOS/Linux installation, driver setup, and virus eradication.', 850.00, '3-4 hours', true),

  -- Desktop Computers
  ('Power Supply (PSU) Replacement', 'Desktop', 'Hardware', 'Diagnose power failures and install tested, properly rated power supplies.', 1100.00, '2-3 hours', true),
  ('Hardware Diagnostics & Troubleshooting', 'Desktop', 'Diagnostic', 'Full component isolation for BSODs, no-POST issues, and random shutdowns.', 750.00, '1 business day', true),
  ('GPU & Cooling System Service', 'Desktop', 'Maintenance', 'Graphics card repasting, fan replacement, and airflow optimization.', 1400.00, '1 business day', true),
  ('Data Recovery & Drive Cloning', 'Desktop', 'Software', 'Logical recovery from failing HDDs/SSDs and safe backup migration.', 2000.00, '1-3 business days', true),

  -- Tablets
  ('Tablet Digitizer & Glass Repair', 'Tablet', 'Hardware', 'Precision touch digitizer and display assembly replacement for iPad and Android tablets.', 3200.00, '1-2 business days', true),
  ('Tablet Battery Replacement', 'Tablet', 'Hardware', 'High-capacity cell replacement with safe adhesive resealing.', 1600.00, '3-5 hours', true),
  ('Charging Port & Button Repair', 'Tablet', 'Hardware', 'Repair damaged charging connectors, power buttons, and volume rockers.', 1200.00, '1 business day', true),

  -- Printers
  ('Printhead Cleaning & Alignment', 'Printer', 'Maintenance', 'Clear clogged ink nozzles, fix streaking, and calibrate color alignment.', 800.00, '2-4 hours', true),
  ('Paper Feed & Roller Replacement', 'Printer', 'Hardware', 'Resolve persistent paper jams and worn pickup rollers.', 950.00, '1 business day', true),
  ('Ink System & Waste Pad Reset', 'Printer', 'Maintenance', 'Service CISS ink lines, purge airlocks, and replace/reset waste ink pads.', 700.00, '2-3 hours', true),

  -- Other Electronics
  ('Game Console HDMI & Thermal Repair', 'Other Electronics', 'Hardware', 'HDMI port micro-soldering and liquid-metal/thermal maintenance for consoles.', 2400.00, '1-3 business days', true),
  ('Audio & Peripheral Repair', 'Other Electronics', 'Hardware', 'Diagnose and repair speakers, monitors, and power adapters.', 1000.00, '1-2 business days', true)
ON CONFLICT (service_name, device_category) DO NOTHING;

-- 3. Sample Contact Inquiries (Public form submissions)
INSERT INTO public.contact_messages (full_name, email, subject, message, status)
VALUES
  ('Maria Santos', 'maria.santos@example.com', 'MacBook Air M2 Screen Quote', 'Hi AYOSMATI team, do you have stock for a 13-inch MacBook Air M2 display assembly?', 'Unread'),
  ('Carlo Mendoza', 'carlo.mendoza@example.com', 'Home Service Availability', 'Do you offer technician visits for desktop PC troubleshooting in Barangay Central, Mati City?', 'Read')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- OPTIONAL: PROMOTING YOUR FIRST ADMIN ACCOUNT
-- After signing up a user through the app (or Supabase Auth -> Users), run:
--
--   UPDATE public.profiles
--   SET role = 'admin', account_status = 'active'
--   WHERE email = 'your-admin-email@example.com';
--
-- To approve a technician who signed up via the Technician Portal:
--
--   UPDATE public.profiles
--   SET account_status = 'active'
--   WHERE email = 'technician@example.com' AND role = 'technician';
--
--   UPDATE public.technician_profiles
--   SET is_available = true
--   WHERE technician_id = (SELECT id FROM public.profiles WHERE email = 'technician@example.com');
-- ============================================================================
