export type UserRole = 'customer' | 'technician' | 'admin';
export type AccountStatus = 'active' | 'pending' | 'deactivated';

export type DeviceCategory =
  | 'Smartphone'
  | 'Laptop'
  | 'Desktop'
  | 'Tablet'
  | 'Printer'
  | 'Other Electronics';

export type RepairType = 'Hardware' | 'Software' | 'Diagnostic' | 'Maintenance';

export type ServiceMethod = 'Drop-off' | 'Technician Visit' | 'Pickup & Delivery';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type TicketStatus =
  | 'Pending'
  | 'Approved'
  | 'Assigned'
  | 'Accepted'
  | 'In Progress'
  | 'On Hold'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled';

export type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled';

export type NotificationCategory =
  | 'Requests'
  | 'Customers'
  | 'Technicians'
  | 'Appointments'
  | 'System';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone_number: string | null;
  role: UserRole;
  account_status: AccountStatus;
  avatar_url: string | null;
  street_address: string | null;
  barangay: string | null;
  city: string | null;
  province: string | null;
  created_at: string;
  updated_at: string;
}

export interface TechnicianProfile {
  technician_id: string;
  employee_code: string;
  specialization: string;
  years_experience: number;
  is_available: boolean;
  working_days: string[];
  work_start_time: string;
  work_end_time: string;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface TechnicianWithProfile extends Profile {
  technician_profiles: TechnicianProfile | null;
}

export interface Device {
  id: string;
  customer_id: string;
  device_category: DeviceCategory;
  brand: string;
  model: string;
  serial_number: string | null;
  description: string | null;
  created_at: string;
}

export interface ServiceType {
  id: string;
  service_name: string;
  device_category: DeviceCategory;
  repair_type: RepairType;
  description: string | null;
  estimated_price: number;
  estimated_duration: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TicketAttachment {
  id: string;
  ticket_id: string;
  file_url: string;
  file_name: string;
  file_size_bytes: number | null;
  uploaded_by: string;
  created_at: string;
}

export interface TechnicianAssignment {
  id: string;
  ticket_id: string;
  technician_id: string;
  assigned_by: string | null;
  assignment_status: 'Assigned' | 'Accepted' | 'Declined' | 'Completed' | 'Reassigned';
  assigned_at: string;
  accepted_at: string | null;
  completed_at: string | null;
  technician?: Pick<Profile, 'id' | 'full_name' | 'email' | 'phone_number' | 'avatar_url'>;
}

export interface RepairStatusLog {
  id: string;
  ticket_id: string;
  updated_by: string | null;
  previous_status: string | null;
  new_status: string;
  remarks: string | null;
  created_at: string;
  updater?: Pick<Profile, 'full_name' | 'role'> | null;
}

export interface RepairTicket {
  id: string;
  request_number: string;
  customer_id: string;
  device_id: string;
  problem_summary: string;
  problem_description: string;
  service_method: ServiceMethod;
  priority: TicketPriority;
  status: TicketStatus;
  preferred_date: string | null;
  additional_instructions: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  street_address: string | null;
  barangay: string | null;
  city: string | null;
  province: string | null;
  landmark: string | null;
  latitude: number | null;
  longitude: number | null;
  estimated_cost: number | null;
  final_cost: number | null;
  created_at: string;
  updated_at: string;
  // Joined relations
  device?: Device;
  customer?: Pick<Profile, 'id' | 'full_name' | 'email' | 'phone_number' | 'avatar_url'>;
  ticket_services?: Array<{
    id: string;
    quoted_price: number | null;
    service_type: ServiceType;
  }>;
  ticket_attachments?: TicketAttachment[];
  technician_assignments?: TechnicianAssignment[];
  repair_status_logs?: RepairStatusLog[];
}

export interface Appointment {
  id: string;
  ticket_id: string;
  technician_id: string | null;
  scheduled_date: string;
  scheduled_time: string;
  service_method: ServiceMethod;
  appointment_status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  ticket?: Pick<RepairTicket, 'id' | 'request_number' | 'problem_summary' | 'status' | 'priority'> & {
    device?: Pick<Device, 'device_category' | 'brand' | 'model'>;
    customer?: Pick<Profile, 'full_name' | 'phone_number'>;
  };
  technician?: Pick<Profile, 'id' | 'full_name'> | null;
}

export interface NotificationItem {
  id: string;
  recipient_id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  related_ticket_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface PlatformSettings {
  id: number;
  business_name: string;
  tagline: string;
  support_email: string;
  phone_number: string;
  business_address: string;
  operating_hours: string;
  language: string;
  timezone: string;
  date_format: string;
  currency: string;
  notify_new_request: boolean;
  notify_status_update: boolean;
  notify_technician_signup: boolean;
  maintenance_mode: boolean;
  updated_at: string;
}

export interface PublicTrackResult {
  id: string;
  request_number: string;
  status: TicketStatus;
  priority: TicketPriority;
  problem_summary: string;
  problem_description: string;
  service_method: ServiceMethod;
  preferred_date: string | null;
  city: string | null;
  province: string | null;
  created_at: string;
  updated_at: string;
  device: {
    device_category: DeviceCategory;
    brand: string;
    model: string;
  };
  technician_name: string | null;
  logs: Array<{
    id: string;
    previous_status: string | null;
    new_status: string;
    remarks: string | null;
    created_at: string;
  }>;
}

export type ActivityEntityType =
  | 'ticket'
  | 'user'
  | 'service'
  | 'appointment'
  | 'settings'
  | 'auth';

export type ActivitySeverity = 'info' | 'success' | 'warning' | 'critical';

export interface SystemActivityLog {
  id: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_role: string | null;
  action: string;
  entity_type: ActivityEntityType;
  entity_id: string | null;
  description: string;
  severity: ActivitySeverity;
  created_at: string;
}

export const DEVICE_CATEGORIES: DeviceCategory[] = [
  'Smartphone',
  'Laptop',
  'Desktop',
  'Tablet',
  'Printer',
  'Other Electronics',
];
