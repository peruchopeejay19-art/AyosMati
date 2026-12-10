-- ============================================================================
-- AYOSMATI: Device Repair Request and Management System
-- File: supabase/functions.sql
-- Description: Security-Definer Helpers, Triggers, Auto-Numbering, and Views
-- Run Order: 2 (after schema.sql)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. SECURITY-DEFINER ROLE HELPERS (prevent recursive RLS lookups)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_technician()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'technician'
      AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_assigned_technician(target_ticket_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.technician_assignments
    WHERE ticket_id = target_ticket_id
      AND technician_id = auth.uid()
      AND assignment_status <> 'Declined'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_ticket_owner(target_ticket_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.repair_tickets
    WHERE id = target_ticket_id
      AND customer_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.can_technician_view_customer(target_customer_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.repair_tickets t
    JOIN public.technician_assignments ta ON ta.ticket_id = t.id
    WHERE t.customer_id = target_customer_id
      AND ta.technician_id = auth.uid()
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. UPDATED_AT TIMESTAMP TRIGGER FUNCTION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_tech_profiles_updated_at ON public.technician_profiles;
CREATE TRIGGER trg_tech_profiles_updated_at
  BEFORE UPDATE ON public.technician_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_service_types_updated_at ON public.service_types;
CREATE TRIGGER trg_service_types_updated_at
  BEFORE UPDATE ON public.service_types
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_repair_tickets_updated_at ON public.repair_tickets;
CREATE TRIGGER trg_repair_tickets_updated_at
  BEFORE UPDATE ON public.repair_tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_appointments_updated_at ON public.appointments;
CREATE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_platform_settings_updated_at ON public.platform_settings;
CREATE TRIGGER trg_platform_settings_updated_at
  BEFORE UPDATE ON public.platform_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. AUTO-GENERATE HUMAN-READABLE REQUEST NUMBER (#AY-YYYY-NNN)
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.repair_ticket_number_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.generate_request_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  seq_val BIGINT;
BEGIN
  IF NEW.request_number IS NULL OR trim(NEW.request_number) = '' THEN
    seq_val := nextval('public.repair_ticket_number_seq');
    NEW.request_number := 'AY-' || to_char(CURRENT_DATE, 'YYYY') || '-' || lpad(seq_val::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_generate_request_number ON public.repair_tickets;
CREATE TRIGGER trg_generate_request_number
  BEFORE INSERT ON public.repair_tickets
  FOR EACH ROW EXECUTE FUNCTION public.generate_request_number();

-- ----------------------------------------------------------------------------
-- 4. AUTO-CREATE PROFILE ON AUTH.USERS SIGNUP
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.technician_code_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role TEXT;
  user_status TEXT;
  tech_code TEXT;
  admin_rec RECORD;
BEGIN
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
  IF user_role NOT IN ('customer', 'technician') THEN
    user_role := 'customer';
  END IF;

  -- Technicians require admin approval before activation
  user_status := CASE WHEN user_role = 'technician' THEN 'pending' ELSE 'active' END;

  INSERT INTO public.profiles (id, full_name, email, phone_number, role, account_status)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'phone_number',
    user_role,
    user_status
  )
  ON CONFLICT (id) DO NOTHING;

  IF user_role = 'technician' THEN
    tech_code := 'TECH-' || lpad(nextval('public.technician_code_seq')::TEXT, 3, '0');
    INSERT INTO public.technician_profiles (
      technician_id,
      employee_code,
      specialization,
      years_experience,
      is_available
    )
    VALUES (
      NEW.id,
      tech_code,
      COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'specialization'), ''), 'General Electronics'),
      COALESCE((NEW.raw_user_meta_data->>'years_experience')::INTEGER, 0),
      false
    )
    ON CONFLICT (technician_id) DO NOTHING;

    -- Notify all active admins of new technician signup
    FOR admin_rec IN SELECT id FROM public.profiles WHERE role = 'admin' AND account_status = 'active' LOOP
      INSERT INTO public.notifications (recipient_id, category, title, message)
      VALUES (
        admin_rec.id,
        'Technicians',
        'New Technician Registration',
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email) || ' registered as a technician and awaits approval.'
      );
    END LOOP;

    INSERT INTO public.system_activity_logs (
      actor_id, actor_name, actor_role, action, entity_type, entity_id, description, severity
    )
    VALUES (
      NEW.id,
      COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
      'technician',
      'TECHNICIAN_REGISTERED',
      'user',
      NEW.email,
      'New technician account registered (' || NEW.email || ') — pending administrator approval.',
      'warning'
    );
  ELSE
    INSERT INTO public.system_activity_logs (
      actor_id, actor_name, actor_role, action, entity_type, entity_id, description, severity
    )
    VALUES (
      NEW.id,
      COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
      user_role,
      'USER_REGISTERED',
      'user',
      NEW.email,
      'New customer account created (' || NEW.email || ').',
      'success'
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 5. AUTO-LOG REPAIR TICKET CREATION & STATUS TRANSITIONS + NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_repair_ticket_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_rec RECORD;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.repair_status_logs (ticket_id, updated_by, previous_status, new_status, remarks)
    VALUES (NEW.id, NEW.customer_id, NULL, NEW.status, 'Repair request submitted by customer.');

    -- Notify customer
    INSERT INTO public.notifications (recipient_id, category, title, message, related_ticket_id)
    VALUES (
      NEW.customer_id,
      'Requests',
      'Repair Request Submitted',
      'Your request #' || NEW.request_number || ' has been received and is pending review.',
      NEW.id
    );

    -- Notify all active admins
    FOR admin_rec IN SELECT id FROM public.profiles WHERE role = 'admin' AND account_status = 'active' LOOP
      INSERT INTO public.notifications (recipient_id, category, title, message, related_ticket_id)
      VALUES (
        admin_rec.id,
        'Requests',
        'New Repair Request #' || NEW.request_number,
        'A new repair request (' || NEW.problem_summary || ') was submitted.',
        NEW.id
      );
    END LOOP;

  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.repair_status_logs (ticket_id, updated_by, previous_status, new_status, remarks)
    VALUES (
      NEW.id,
      COALESCE(auth.uid(), NEW.customer_id),
      OLD.status,
      NEW.status,
      'Status changed from ' || OLD.status || ' to ' || NEW.status || '.'
    );

    -- Notify customer of status change
    INSERT INTO public.notifications (recipient_id, category, title, message, related_ticket_id)
    VALUES (
      NEW.customer_id,
      'Requests',
      'Repair Status Updated: ' || NEW.status,
      'Request #' || NEW.request_number || ' is now ' || NEW.status || '.',
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_log_repair_ticket_events ON public.repair_tickets;
CREATE TRIGGER trg_log_repair_ticket_events
  AFTER INSERT OR UPDATE ON public.repair_tickets
  FOR EACH ROW EXECUTE FUNCTION public.log_repair_ticket_events();

-- ----------------------------------------------------------------------------
-- 6. PUBLIC TRACKING RPC (safe read-only lookup by request_number)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.track_repair_by_number(req_num TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'id', t.id,
    'request_number', t.request_number,
    'status', t.status,
    'priority', t.priority,
    'problem_summary', t.problem_summary,
    'problem_description', t.problem_description,
    'service_method', t.service_method,
    'preferred_date', t.preferred_date,
    'city', t.city,
    'province', t.province,
    'created_at', t.created_at,
    'updated_at', t.updated_at,
    'device', jsonb_build_object(
      'device_category', d.device_category,
      'brand', d.brand,
      'model', d.model
    ),
    'technician_name', (
      SELECT p.full_name
      FROM public.technician_assignments ta
      JOIN public.profiles p ON p.id = ta.technician_id
      WHERE ta.ticket_id = t.id AND ta.assignment_status <> 'Declined'
      ORDER BY ta.assigned_at DESC
      LIMIT 1
    ),
    'logs', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', l.id,
          'previous_status', l.previous_status,
          'new_status', l.new_status,
          'remarks', l.remarks,
          'created_at', l.created_at
        ) ORDER BY l.created_at DESC
      )
      FROM public.repair_status_logs l
      WHERE l.ticket_id = t.id
    ), '[]'::jsonb)
  ) INTO result
  FROM public.repair_tickets t
  JOIN public.devices d ON d.id = t.device_id
  WHERE upper(t.request_number) = upper(trim(replace(req_num, '#', '')))
  LIMIT 1;

  RETURN result;
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. ANALYTICS VIEWS FOR ADMIN DASHBOARD & BUSINESS INSIGHTS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.admin_dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM public.repair_tickets) AS total_requests,
  (SELECT COUNT(*) FROM public.repair_tickets WHERE status = 'Pending') AS pending_requests,
  (SELECT COUNT(*) FROM public.repair_tickets WHERE status IN ('Assigned', 'Accepted', 'In Progress', 'On Hold')) AS in_progress_requests,
  (SELECT COUNT(*) FROM public.repair_tickets WHERE status = 'Completed') AS completed_requests,
  (SELECT COUNT(*) FROM public.repair_tickets WHERE status IN ('Cancelled', 'Rejected')) AS cancelled_requests,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'customer') AS total_customers,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'technician') AS total_technicians,
  (SELECT COUNT(*) FROM public.technician_profiles WHERE is_available = true) AS available_technicians;

CREATE OR REPLACE VIEW public.monthly_repair_stats AS
SELECT
  to_char(date_trunc('month', created_at), 'YYYY-MM') AS month_key,
  to_char(date_trunc('month', created_at), 'Mon') AS month_label,
  COUNT(*) AS total_requests,
  COUNT(*) FILTER (WHERE status = 'Completed') AS completed_requests,
  COUNT(*) FILTER (WHERE status IN ('Cancelled', 'Rejected')) AS cancelled_requests
FROM public.repair_tickets
WHERE created_at >= date_trunc('month', now()) - INTERVAL '11 months'
GROUP BY date_trunc('month', created_at)
ORDER BY date_trunc('month', created_at);

CREATE OR REPLACE VIEW public.technician_workload_summary AS
SELECT
  p.id AS technician_id,
  p.full_name,
  p.email,
  p.account_status,
  tp.employee_code,
  tp.specialization,
  tp.years_experience,
  tp.is_available,
  COUNT(ta.id) FILTER (WHERE t.status IN ('Assigned', 'Accepted', 'In Progress', 'On Hold')) AS active_jobs,
  COUNT(ta.id) FILTER (WHERE t.status = 'Completed') AS completed_jobs,
  COUNT(ta.id) AS total_assigned
FROM public.profiles p
JOIN public.technician_profiles tp ON tp.technician_id = p.id
LEFT JOIN public.technician_assignments ta ON ta.technician_id = p.id AND ta.assignment_status <> 'Declined'
LEFT JOIN public.repair_tickets t ON t.id = ta.ticket_id
WHERE p.role = 'technician'
GROUP BY p.id, p.full_name, p.email, p.account_status, tp.employee_code, tp.specialization, tp.years_experience, tp.is_available;

-- ----------------------------------------------------------------------------
-- 8. AUTO-LOG SYSTEM ACTIVITY FOR TICKETS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_system_activity_on_ticket()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_prof RECORD;
BEGIN
  SELECT full_name, role INTO actor_prof
  FROM public.profiles
  WHERE id = COALESCE(auth.uid(), NEW.customer_id);

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.system_activity_logs (
      actor_id, actor_name, actor_role, action, entity_type, entity_id, description, severity
    )
    VALUES (
      NEW.customer_id,
      COALESCE(actor_prof.full_name, NEW.contact_name, 'Customer'),
      COALESCE(actor_prof.role, 'customer'),
      'TICKET_CREATED',
      'ticket',
      NEW.request_number,
      'Submitted new repair request #' || NEW.request_number || ' (' || NEW.problem_summary || ').',
      'info'
    );
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.system_activity_logs (
      actor_id, actor_name, actor_role, action, entity_type, entity_id, description, severity
    )
    VALUES (
      auth.uid(),
      COALESCE(actor_prof.full_name, 'System'),
      COALESCE(actor_prof.role, 'system'),
      'TICKET_STATUS_CHANGED',
      'ticket',
      NEW.request_number,
      'Ticket #' || NEW.request_number || ' changed from "' || OLD.status || '" to "' || NEW.status || '".',
      CASE
        WHEN NEW.status = 'Completed' THEN 'success'
        WHEN NEW.status IN ('Rejected', 'Cancelled') THEN 'warning'
        ELSE 'info'
      END
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_system_activity_ticket ON public.repair_tickets;
CREATE TRIGGER trg_system_activity_ticket
  AFTER INSERT OR UPDATE ON public.repair_tickets
  FOR EACH ROW EXECUTE FUNCTION public.log_system_activity_on_ticket();

