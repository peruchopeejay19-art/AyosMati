import { supabase } from '../lib/supabase';
import { logSystemActivity } from './adminService';
import type { Appointment, RepairTicket, TicketStatus } from '../types/database';

const TICKET_SELECT = `
  *,
  device:devices(*),
  customer:profiles!repair_tickets_customer_id_fkey(id, full_name, email, phone_number, avatar_url),
  ticket_services(id, quoted_price, service_type:service_types(*)),
  ticket_attachments(*),
  technician_assignments(*, technician:profiles!technician_assignments_technician_id_fkey(id, full_name, email, phone_number, avatar_url)),
  repair_status_logs(*, updater:profiles!repair_status_logs_updated_by_fkey(full_name, role))
`;

export async function fetchTechnicianAssignedTickets(technicianId: string): Promise<RepairTicket[]> {
  const { data: assignments, error: aErr } = await supabase
    .from('technician_assignments')
    .select('ticket_id')
    .eq('technician_id', technicianId)
    .neq('assignment_status', 'Declined');

  if (aErr) throw new Error(aErr.message);
  const ids = (assignments || []).map((a) => a.ticket_id);
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from('repair_tickets')
    .select(TICKET_SELECT)
    .in('id', ids)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as RepairTicket[]) || [];
}

export async function fetchIncomingTickets(): Promise<RepairTicket[]> {
  const { data, error } = await supabase
    .from('repair_tickets')
    .select(TICKET_SELECT)
    .in('status', ['Pending', 'Approved'])
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as RepairTicket[]) || [];
}

export async function fetchTicketById(ticketId: string): Promise<RepairTicket | null> {
  const { data, error } = await supabase
    .from('repair_tickets')
    .select(TICKET_SELECT)
    .eq('id', ticketId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as unknown as RepairTicket) || null;
}

export async function acceptIncomingTicket(ticketId: string, technicianId: string): Promise<void> {
  const { error: assignErr } = await supabase.from('technician_assignments').insert({
    ticket_id: ticketId,
    technician_id: technicianId,
    assigned_by: technicianId,
    assignment_status: 'Accepted',
    accepted_at: new Date().toISOString(),
  });
  if (assignErr) throw new Error(assignErr.message);

  const { error: ticketErr } = await supabase
    .from('repair_tickets')
    .update({ status: 'Accepted' })
    .eq('id', ticketId);
  if (ticketErr) throw new Error(ticketErr.message);

  await logSystemActivity({
    action: 'TECHNICIAN_ACCEPTED_TICKET',
    entityType: 'ticket',
    entityId: ticketId,
    description: 'Technician accepted incoming repair ticket.',
    severity: 'success',
  });
}

export async function updateTicketStatusWithNote(
  ticketId: string,
  newStatus: TicketStatus,
  userId: string,
  previousStatus: string,
  remarks?: string
): Promise<void> {
  const { error } = await supabase
    .from('repair_tickets')
    .update({ status: newStatus })
    .eq('id', ticketId);

  if (error) throw new Error(error.message);

  if (remarks && remarks.trim().length > 0) {
    await supabase.from('repair_status_logs').insert({
      ticket_id: ticketId,
      updated_by: userId,
      previous_status: previousStatus,
      new_status: newStatus,
      remarks: remarks.trim(),
    });
  }

  if (newStatus === 'Completed') {
    await supabase
      .from('technician_assignments')
      .update({ assignment_status: 'Completed', completed_at: new Date().toISOString() })
      .eq('ticket_id', ticketId)
      .eq('technician_id', userId);
  }
}

export async function fetchTechnicianAppointments(technicianId: string): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select(
      `
      *,
      ticket:repair_tickets(id, request_number, problem_summary, status, priority, device:devices(device_category, brand, model), customer:profiles!repair_tickets_customer_id_fkey(full_name, phone_number))
    `
    )
    .eq('technician_id', technicianId)
    .order('scheduled_date', { ascending: true });

  if (error) throw new Error(error.message);
  return (data as unknown as Appointment[]) || [];
}
