import { supabase } from '../lib/supabase';
import type {
  ActivityEntityType,
  ActivitySeverity,
  Appointment,
  AppointmentStatus,
  PlatformSettings,
  Profile,
  RepairTicket,
  ServiceType,
  SystemActivityLog,
  TechnicianWithProfile,
  TicketPriority,
  TicketStatus,
} from '../types/database';

const ADMIN_TICKET_SELECT = `
  *,
  device:devices(*),
  customer:profiles!repair_tickets_customer_id_fkey(id, full_name, email, phone_number, avatar_url),
  ticket_services(id, quoted_price, service_type:service_types(*)),
  ticket_attachments(*),
  technician_assignments(*, technician:profiles!technician_assignments_technician_id_fkey(id, full_name, email, phone_number, avatar_url)),
  repair_status_logs(*, updater:profiles!repair_status_logs_updated_by_fkey(full_name, role))
`;

export async function fetchAllTickets(): Promise<RepairTicket[]> {
  const { data, error } = await supabase
    .from('repair_tickets')
    .select(ADMIN_TICKET_SELECT)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as RepairTicket[]) || [];
}

export async function fetchAllCustomers(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'customer')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as Profile[]) || [];
}

export async function fetchAllTechnicians(): Promise<TechnicianWithProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*, technician_profiles(*)')
    .eq('role', 'technician')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as TechnicianWithProfile[]) || [];
}

export async function fetchAllServices(): Promise<ServiceType[]> {
  const { data, error } = await supabase
    .from('service_types')
    .select('*')
    .order('device_category')
    .order('service_name');

  if (error) throw new Error(error.message);
  return (data as ServiceType[]) || [];
}

export async function fetchAllAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select(
      `
      *,
      ticket:repair_tickets(id, request_number, problem_summary, status, priority, device:devices(device_category, brand, model), customer:profiles!repair_tickets_customer_id_fkey(full_name, phone_number)),
      technician:profiles!appointments_technician_id_fkey(id, full_name)
    `
    )
    .order('scheduled_date', { ascending: true });

  if (error) throw new Error(error.message);
  return (data as unknown as Appointment[]) || [];
}

export async function approveAndAssignTicket(params: {
  ticketId: string;
  technicianId: string;
  adminId: string;
  priority: TicketPriority;
  scheduledDate?: string;
  scheduledTime?: string;
  serviceMethod: string;
}): Promise<void> {
  const { ticketId, technicianId, adminId, priority, scheduledDate, scheduledTime, serviceMethod } =
    params;

  const { error: tErr } = await supabase
    .from('repair_tickets')
    .update({ status: 'Assigned', priority })
    .eq('id', ticketId);
  if (tErr) throw new Error(tErr.message);

  if (technicianId) {
    const { error: aErr } = await supabase.from('technician_assignments').insert({
      ticket_id: ticketId,
      technician_id: technicianId,
      assigned_by: adminId,
      assignment_status: 'Assigned',
    });
    if (aErr) throw new Error(aErr.message);

    // Notify assigned technician
    await supabase.from('notifications').insert({
      recipient_id: technicianId,
      category: 'Requests',
      title: 'New Repair Assigned',
      message: 'An administrator assigned a repair ticket to your queue.',
      related_ticket_id: ticketId,
    });
  }

  if (scheduledDate) {
    await supabase.from('appointments').insert({
      ticket_id: ticketId,
      technician_id: technicianId || null,
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime ? `${scheduledTime}:00` : '09:00:00',
      service_method: serviceMethod,
      appointment_status: 'Confirmed',
    });
  }

  await logSystemActivity({
    action: 'TECHNICIAN_ASSIGNED',
    entityType: 'ticket',
    entityId: ticketId,
    description: `Approved ticket and assigned technician (Priority: ${priority}).`,
    severity: 'success',
  });
}

export async function updateTicketStatusAdmin(
  ticketId: string,
  status: TicketStatus
): Promise<void> {
  const { error } = await supabase.from('repair_tickets').update({ status }).eq('id', ticketId);
  if (error) throw new Error(error.message);

  await logSystemActivity({
    action: 'TICKET_STATUS_UPDATED',
    entityType: 'ticket',
    entityId: ticketId,
    description: `Administrator changed ticket status to "${status}".`,
    severity: status === 'Rejected' || status === 'Cancelled' ? 'warning' : 'info',
  });
}

export async function updateUserAccountStatus(
  userId: string,
  accountStatus: 'active' | 'pending' | 'deactivated'
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ account_status: accountStatus })
    .eq('id', userId);
  if (error) throw new Error(error.message);

  await logSystemActivity({
    action: 'USER_ACCOUNT_STATUS_CHANGED',
    entityType: 'user',
    entityId: userId,
    description: `User account status updated to "${accountStatus}".`,
    severity: accountStatus === 'deactivated' ? 'warning' : 'success',
  });
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus,
  newDate?: string,
  newTime?: string
): Promise<void> {
  const updateObj: Record<string, unknown> = { appointment_status: status };
  if (newDate) updateObj.scheduled_date = newDate;
  if (newTime) updateObj.scheduled_time = `${newTime}:00`;

  const { error } = await supabase.from('appointments').update(updateObj).eq('id', appointmentId);
  if (error) throw new Error(error.message);

  await logSystemActivity({
    action: 'APPOINTMENT_UPDATED',
    entityType: 'appointment',
    entityId: appointmentId,
    description: `Appointment status changed to "${status}".`,
    severity: status === 'Cancelled' ? 'warning' : 'info',
  });
}

export async function logSystemActivity(params: {
  action: string;
  entityType: ActivityEntityType;
  entityId?: string;
  description: string;
  severity?: ActivitySeverity;
}): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  const actorId = userData.user?.id ?? null;

  let actorName = userData.user?.email ?? 'System';
  let actorRole = 'system';

  if (actorId) {
    const { data: prof } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', actorId)
      .maybeSingle();
    if (prof) {
      actorName = prof.full_name;
      actorRole = prof.role;
    }
  }

  await supabase.from('system_activity_logs').insert({
    actor_id: actorId,
    actor_name: actorName,
    actor_role: actorRole,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    description: params.description,
    severity: params.severity ?? 'info',
  });
}

export async function fetchSystemActivityLogs(): Promise<SystemActivityLog[]> {
  const { data, error } = await supabase
    .from('system_activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);
  return (data as SystemActivityLog[]) || [];
}

export async function fetchPlatformSettings(): Promise<PlatformSettings | null> {
  const { data, error } = await supabase
    .from('platform_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as PlatformSettings) || null;
}

export function exportRowsToCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const val = r[h] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
