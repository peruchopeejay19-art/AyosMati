# AYOSMATI Data Dictionary

Complete attribute specification for all 13 PostgreSQL tables in `supabase/schema.sql`.

---

## 1. `profiles`
Stores core user identity and role metadata synced 1:1 with `auth.users`.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, FK -> auth.users(id)` | Supabase Auth user identifier |
| `full_name` | `TEXT` | `NOT NULL, CHECK(len >= 2)` | User's display full name |
| `email` | `TEXT` | `NOT NULL, UNIQUE` | Registered email address |
| `phone_number` | `TEXT` | Nullable | Contact mobile number |
| `role` | `TEXT` | `NOT NULL, DEFAULT 'customer', CHECK IN ('customer','technician','admin')` | Role-based access control tier |
| `account_status` | `TEXT` | `NOT NULL, DEFAULT 'active', CHECK IN ('active','pending','deactivated')` | Account approval/activation state |
| `avatar_url` | `TEXT` | Nullable | Public Storage URL for profile photo |
| `street_address` | `TEXT` | Nullable | Street / house number |
| `barangay` | `TEXT` | Nullable | Barangay / neighborhood |
| `city` | `TEXT` | Nullable | City / municipality |
| `province` | `TEXT` | Nullable | Province |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Last modification timestamp |

---

## 2. `technician_profiles`
1:1 extension table for technician-specific attributes (3NF separation).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `technician_id` | `UUID` | `PK, FK -> profiles(id)` | References technician user |
| `employee_code` | `TEXT` | `NOT NULL, UNIQUE` | Human-readable ID (e.g., `TECH-001`) |
| `specialization` | `TEXT` | `NOT NULL, DEFAULT 'General Electronics'` | Primary repair domain |
| `years_experience` | `INTEGER` | `NOT NULL, DEFAULT 0, CHECK(0..60)` | Years of repair experience |
| `is_available` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Live availability toggle |
| `working_days` | `TEXT[]` | `NOT NULL, DEFAULT ['Mon'..'Sat']` | Active working days of week |
| `work_start_time` | `TIME` | `NOT NULL, DEFAULT '08:00:00'` | Daily shift start |
| `work_end_time` | `TIME` | `NOT NULL, DEFAULT '17:00:00'` | Daily shift end |
| `bio` | `TEXT` | Nullable | Optional technician biography |

---

## 3. `devices`
Customer devices registered for repair.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Device identifier |
| `customer_id` | `UUID` | `NOT NULL, FK -> profiles(id)` | Owner of the device |
| `device_category` | `TEXT` | `NOT NULL, CHECK IN (6 categories)` | Smartphone, Laptop, Desktop, Tablet, Printer, Other Electronics |
| `brand` | `TEXT` | `NOT NULL` | Manufacturer (e.g., Apple, Samsung, Lenovo) |
| `model` | `TEXT` | `NOT NULL` | Specific model (e.g., iPhone 15 Pro) |
| `serial_number` | `TEXT` | Nullable | Optional IMEI / serial number |
| `description` | `TEXT` | Nullable | Physical condition notes |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Creation timestamp |

---

## 4. `service_types`
Catalog of repair services managed by Administrators.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Service type identifier |
| `service_name` | `TEXT` | `NOT NULL, UNIQUE(service_name, device_category)` | Name of repair service |
| `device_category` | `TEXT` | `NOT NULL, CHECK IN (6 categories)` | Target device category |
| `repair_type` | `TEXT` | `NOT NULL, CHECK IN ('Hardware','Software','Diagnostic','Maintenance')` | Classification of repair |
| `description` | `TEXT` | Nullable | Customer-facing service details |
| `estimated_price` | `NUMERIC(10,2)` | `NOT NULL, CHECK >= 0` | Baseline price in PHP (₱) |
| `estimated_duration` | `TEXT` | `DEFAULT '1-2 business days'` | Expected turnaround time |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Visibility toggle in catalog |

---

## 5. `repair_tickets`
Core transactional table representing customer repair requests.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Ticket identifier |
| `request_number` | `TEXT` | `NOT NULL, UNIQUE` | Auto-generated tracking code (`AY-YYYY-NNN`) |
| `customer_id` | `UUID` | `NOT NULL, FK -> profiles(id)` | Requesting customer |
| `device_id` | `UUID` | `NOT NULL, FK -> devices(id)` | Target device |
| `problem_summary` | `TEXT` | `NOT NULL` | Short title of reported issue |
| `problem_description` | `TEXT` | `NOT NULL` | Detailed description of symptoms |
| `service_method` | `TEXT` | `NOT NULL, CHECK IN ('Drop-off','Technician Visit','Pickup & Delivery')` | Fulfillment method |
| `priority` | `TEXT` | `NOT NULL, DEFAULT 'Medium', CHECK IN ('Low','Medium','High','Urgent')` | Urgency tier |
| `status` | `TEXT` | `NOT NULL, DEFAULT 'Pending', CHECK IN (9 states)` | Workflow status |
| `preferred_date` | `DATE` | Nullable | Customer's preferred date |
| `additional_instructions` | `TEXT` | Nullable | Extra customer notes |
| `street_address`, `barangay`, `city`, `province`, `landmark` | `TEXT` | Nullable | Service location address fields |
| `latitude`, `longitude` | `NUMERIC(9,6)` | Nullable | Map pin coordinates |
| `estimated_cost`, `final_cost` | `NUMERIC(10,2)` | `CHECK >= 0` | Quoted & final repair cost (₱) |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Audit timestamps |

---

## 6. `ticket_services` (M:N Junction)
Links a `repair_tickets` row to one or more `service_types`.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Row identifier |
| `ticket_id` | `UUID` | `NOT NULL, FK -> repair_tickets(id)` | Repair ticket reference |
| `service_type_id` | `UUID` | `NOT NULL, FK -> service_types(id)` | Selected service reference |
| `quoted_price` | `NUMERIC(10,2)` | `CHECK >= 0` | Snapshot price at booking |
| *(composite)* | — | `UNIQUE(ticket_id, service_type_id)` | Prevents duplicate service entries per ticket |

---

## 7. `ticket_attachments`
Metadata for issue photos stored in Supabase Storage (`repair-attachments` bucket).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Attachment identifier |
| `ticket_id` | `UUID` | `NOT NULL, FK -> repair_tickets(id)` | Parent repair ticket |
| `file_url` | `TEXT` | `NOT NULL` | Storage public URL |
| `file_name` | `TEXT` | `NOT NULL` | Original uploaded filename |
| `file_size_bytes` | `INTEGER` | Nullable | File size in bytes |
| `uploaded_by` | `UUID` | `NOT NULL, FK -> profiles(id)` | Uploader profile |

---

## 8. `technician_assignments`
Tracks assignment lifecycle between tickets and technicians.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Assignment identifier |
| `ticket_id` | `UUID` | `NOT NULL, FK -> repair_tickets(id)` | Assigned ticket |
| `technician_id` | `UUID` | `NOT NULL, FK -> profiles(id)` | Assigned technician |
| `assigned_by` | `UUID` | `FK -> profiles(id)` | Admin who assigned (or self) |
| `assignment_status` | `TEXT` | `CHECK IN ('Assigned','Accepted','Declined','Completed','Reassigned')` | Assignment state |
| `assigned_at`, `accepted_at`, `completed_at` | `TIMESTAMPTZ` | — | Lifecycle timestamps |

---

## 9. `repair_status_logs`
Immutable timeline of status updates and technician remarks.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Log entry identifier |
| `ticket_id` | `UUID` | `NOT NULL, FK -> repair_tickets(id)` | Ticket being logged |
| `updated_by` | `UUID` | `FK -> profiles(id)` | Actor who changed status |
| `previous_status` | `TEXT` | Nullable | Prior status |
| `new_status` | `TEXT` | `NOT NULL` | Resulting status |
| `remarks` | `TEXT` | Nullable | Technician/Admin note |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Log timestamp |

---

## 10. `appointments`
Scheduled drop-off or on-site visit calendar slots.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Appointment identifier |
| `ticket_id` | `UUID` | `NOT NULL, FK -> repair_tickets(id)` | Associated ticket |
| `technician_id` | `UUID` | `FK -> profiles(id)` | Assigned technician |
| `scheduled_date` | `DATE` | `NOT NULL` | Appointment date |
| `scheduled_time` | `TIME` | `NOT NULL` | Appointment time |
| `service_method` | `TEXT` | `NOT NULL` | Drop-off / Technician Visit / Pickup & Delivery |
| `appointment_status` | `TEXT` | `CHECK IN ('Pending','Confirmed','Rescheduled','Completed','Cancelled')` | Schedule status |
| `notes` | `TEXT` | Nullable | Scheduling remarks |

---

## 11. `notifications`
In-app alerts delivered to customers, technicians, and administrators.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Notification identifier |
| `recipient_id` | `UUID` | `NOT NULL, FK -> profiles(id)` | Target user |
| `category` | `TEXT` | `CHECK IN ('Requests','Customers','Technicians','Appointments','System')` | Filter category |
| `title` | `TEXT` | `NOT NULL` | Notification heading |
| `message` | `TEXT` | `NOT NULL` | Detailed message body |
| `related_ticket_id` | `UUID` | `FK -> repair_tickets(id)` | Optional ticket link |
| `is_read` | `BOOLEAN` | `NOT NULL, DEFAULT false` | Read indicator |

---

## 12. `contact_messages`
Public website Contact Us form submissions.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Message identifier |
| `full_name` | `TEXT` | `NOT NULL` | Sender name |
| `email` | `TEXT` | `NOT NULL` | Sender email |
| `subject` | `TEXT` | `NOT NULL` | Inquiry subject |
| `message` | `TEXT` | `NOT NULL` | Inquiry body |
| `status` | `TEXT` | `CHECK IN ('Unread','Read','Replied')` | Admin triage status |

---

## 13. `platform_settings`
Singleton configuration row (`id = 1`) editable in Admin System Configuration.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PK, CHECK(id = 1)` | Enforces single settings row |
| `business_name`, `tagline`, `support_email`, `phone_number`, `business_address`, `operating_hours` | `TEXT` | `NOT NULL` | Public business details |
| `language`, `timezone`, `date_format`, `currency` | `TEXT` | `NOT NULL` | Localization preferences |
| `notify_new_request`, `notify_status_update`, `notify_technician_signup`, `maintenance_mode` | `BOOLEAN` | `NOT NULL` | Feature & notification toggles |
