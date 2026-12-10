-- ============================================================================
-- AYOSMATI: Device Repair Request and Management System
-- File: supabase/policies.sql
-- Description: Strict Row Level Security (RLS) Policies for All 13 Tables
-- Run Order: 3 (after schema.sql and functions.sql)
-- ============================================================================

-- Grant schema, table, sequence, and function privileges (RLS enforces row-level access)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON public.service_types, public.platform_settings, public.profiles, public.technician_profiles TO anon;
GRANT INSERT ON public.contact_messages TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_status_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_activity_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own_or_admin_or_assigned" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin_or_assigned"
  ON public.profiles FOR SELECT
  USING (
    id = auth.uid()
    OR public.is_admin()
    OR (role = 'technician' AND account_status = 'active')
    OR (public.is_active_technician() AND public.can_technician_view_customer(id))
  );

DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = public.get_my_role()
  );

DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_admin_all"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. TECHNICIAN_PROFILES
-- ----------------------------------------------------------------------------
CREATE POLICY "tech_profiles_public_read_active"
  ON public.technician_profiles FOR SELECT
  USING (
    technician_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = technician_profiles.technician_id
        AND p.role = 'technician'
        AND p.account_status = 'active'
    )
  );

CREATE POLICY "tech_profiles_update_own"
  ON public.technician_profiles FOR UPDATE
  USING (technician_id = auth.uid())
  WITH CHECK (technician_id = auth.uid());

CREATE POLICY "tech_profiles_admin_all"
  ON public.technician_profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. DEVICES
-- ----------------------------------------------------------------------------
CREATE POLICY "devices_select_own_or_tech_or_admin"
  ON public.devices FOR SELECT
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR (
      public.is_active_technician()
      AND EXISTS (
        SELECT 1 FROM public.repair_tickets t
        WHERE t.device_id = devices.id
          AND (public.is_assigned_technician(t.id) OR t.status IN ('Pending', 'Approved'))
      )
    )
  );

CREATE POLICY "devices_insert_own"
  ON public.devices FOR INSERT
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "devices_update_own_or_admin"
  ON public.devices FOR UPDATE
  USING (customer_id = auth.uid() OR public.is_admin())
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "devices_delete_admin"
  ON public.devices FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. SERVICE_TYPES (Public catalog read; Admin full CRUD)
-- ----------------------------------------------------------------------------
CREATE POLICY "service_types_public_read"
  ON public.service_types FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "service_types_admin_all"
  ON public.service_types FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. REPAIR_TICKETS
-- ----------------------------------------------------------------------------
CREATE POLICY "tickets_select_role_scoped"
  ON public.repair_tickets FOR SELECT
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR public.is_assigned_technician(id)
    OR (public.is_active_technician() AND status IN ('Pending', 'Approved'))
  );

CREATE POLICY "tickets_insert_customer"
  ON public.repair_tickets FOR INSERT
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "tickets_update_customer_cancel_or_edit_pending"
  ON public.repair_tickets FOR UPDATE
  USING (customer_id = auth.uid() AND status IN ('Pending', 'Approved'))
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "tickets_update_assigned_technician"
  ON public.repair_tickets FOR UPDATE
  USING (
    public.is_assigned_technician(id)
    OR (public.is_active_technician() AND status IN ('Pending', 'Approved'))
  )
  WITH CHECK (
    public.is_assigned_technician(id)
    OR (public.is_active_technician() AND status IN ('Assigned', 'Accepted', 'In Progress', 'On Hold', 'Completed'))
  );

CREATE POLICY "tickets_admin_all"
  ON public.repair_tickets FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. TICKET_SERVICES (M:N Junction)
-- ----------------------------------------------------------------------------
CREATE POLICY "ticket_services_select"
  ON public.ticket_services FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = ticket_services.ticket_id
        AND (t.customer_id = auth.uid() OR public.is_assigned_technician(t.id) OR (public.is_active_technician() AND t.status IN ('Pending', 'Approved')))
    )
  );

CREATE POLICY "ticket_services_insert_owner_or_admin"
  ON public.ticket_services FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = ticket_services.ticket_id AND t.customer_id = auth.uid()
    )
  );

CREATE POLICY "ticket_services_admin_all"
  ON public.ticket_services FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. TICKET_ATTACHMENTS
-- ----------------------------------------------------------------------------
CREATE POLICY "ticket_attachments_select"
  ON public.ticket_attachments FOR SELECT
  USING (
    public.is_admin()
    OR uploaded_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = ticket_attachments.ticket_id
        AND (t.customer_id = auth.uid() OR public.is_assigned_technician(t.id))
    )
  );

CREATE POLICY "ticket_attachments_insert"
  ON public.ticket_attachments FOR INSERT
  WITH CHECK (uploaded_by = auth.uid() OR public.is_admin());

CREATE POLICY "ticket_attachments_admin_delete"
  ON public.ticket_attachments FOR DELETE
  USING (public.is_admin() OR uploaded_by = auth.uid());

-- ----------------------------------------------------------------------------
-- 8. TECHNICIAN_ASSIGNMENTS
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "assignments_select" ON public.technician_assignments;
CREATE POLICY "assignments_select"
  ON public.technician_assignments FOR SELECT
  USING (
    public.is_admin()
    OR technician_id = auth.uid()
    OR public.is_ticket_owner(ticket_id)
  );

CREATE POLICY "assignments_tech_self_accept"
  ON public.technician_assignments FOR INSERT
  WITH CHECK (public.is_admin() OR (public.is_active_technician() AND technician_id = auth.uid()));

CREATE POLICY "assignments_tech_update_own"
  ON public.technician_assignments FOR UPDATE
  USING (technician_id = auth.uid() OR public.is_admin())
  WITH CHECK (technician_id = auth.uid() OR public.is_admin());

CREATE POLICY "assignments_admin_delete"
  ON public.technician_assignments FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. REPAIR_STATUS_LOGS
-- ----------------------------------------------------------------------------
CREATE POLICY "status_logs_select"
  ON public.repair_status_logs FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = repair_status_logs.ticket_id
        AND (t.customer_id = auth.uid() OR public.is_assigned_technician(t.id))
    )
  );

CREATE POLICY "status_logs_insert_authenticated"
  ON public.repair_status_logs FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = repair_status_logs.ticket_id
        AND (t.customer_id = auth.uid() OR public.is_assigned_technician(t.id))
    )
  );

-- ----------------------------------------------------------------------------
-- 10. APPOINTMENTS
-- ----------------------------------------------------------------------------
CREATE POLICY "appointments_select"
  ON public.appointments FOR SELECT
  USING (
    public.is_admin()
    OR technician_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = appointments.ticket_id
        AND (t.customer_id = auth.uid() OR public.is_assigned_technician(t.id))
    )
  );

CREATE POLICY "appointments_insert_customer_or_admin"
  ON public.appointments FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.repair_tickets t
      WHERE t.id = appointments.ticket_id AND t.customer_id = auth.uid()
    )
  );

CREATE POLICY "appointments_update_admin_or_tech"
  ON public.appointments FOR UPDATE
  USING (public.is_admin() OR technician_id = auth.uid())
  WITH CHECK (public.is_admin() OR technician_id = auth.uid());

CREATE POLICY "appointments_delete_admin"
  ON public.appointments FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE POLICY "notifications_select_own"
  ON public.notifications FOR SELECT
  USING (recipient_id = auth.uid() OR public.is_admin());

CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE
  USING (recipient_id = auth.uid() OR public.is_admin())
  WITH CHECK (recipient_id = auth.uid() OR public.is_admin());

CREATE POLICY "notifications_insert_admin_or_system"
  ON public.notifications FOR INSERT
  WITH CHECK (public.is_admin() OR recipient_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 12. CONTACT_MESSAGES (Anyone can submit; only Admin reads/updates)
-- ----------------------------------------------------------------------------
CREATE POLICY "contact_messages_public_insert"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "contact_messages_admin_all"
  ON public.contact_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 13. PLATFORM_SETTINGS (Public read; Admin update)
-- ----------------------------------------------------------------------------
CREATE POLICY "platform_settings_public_read"
  ON public.platform_settings FOR SELECT
  USING (true);

CREATE POLICY "platform_settings_admin_all"
  ON public.platform_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 14. SYSTEM_ACTIVITY_LOGS (Admins read all; authenticated actors can append)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "activity_logs_admin_select" ON public.system_activity_logs;
CREATE POLICY "activity_logs_admin_select"
  ON public.system_activity_logs FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "activity_logs_authenticated_insert" ON public.system_activity_logs;
CREATE POLICY "activity_logs_authenticated_insert"
  ON public.system_activity_logs FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' OR public.is_admin());

-- ----------------------------------------------------------------------------
-- STORAGE POLICIES (repair-attachments & avatars buckets)
-- ----------------------------------------------------------------------------
CREATE POLICY "storage_repair_attachments_read"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('repair-attachments', 'avatars'));

CREATE POLICY "storage_authenticated_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id IN ('repair-attachments', 'avatars') AND auth.role() = 'authenticated');

CREATE POLICY "storage_owner_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id IN ('repair-attachments', 'avatars') AND auth.uid() = owner);
