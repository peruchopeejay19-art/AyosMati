# AYOSMATI Database Normalization (UNF to 3NF)

This document demonstrates the systematic normalization of the **AYOSMATI: Device Repair Request and Management System** relational database from Unnormalized Form (UNF) through First (1NF), Second (2NF), and Third Normal Form (3NF).

---

## 1. Unnormalized Form (UNF)

In an unnormalized repair log spreadsheet, a single row mixes customer details, device details, multiple requested services, multiple uploaded photos, technician details, appointment schedule, and repeated status history entries:

```text
REPAIR_RECORD (
  request_number,
  customer_name, customer_email, customer_phone, customer_address,
  device_category, device_brand, device_model,
  problem_summary, problem_description,
  { service_name, repair_type, estimated_price },          -- repeating group
  { attachment_file_name, attachment_file_url },           -- repeating group
  technician_name, technician_code, specialization, years_experience,
  scheduled_date, scheduled_time, service_method,
  { log_timestamp, previous_status, new_status, remarks }  -- repeating group
)
```

### Problems in UNF
- **Repeating groups**: A repair ticket can require multiple services (e.g., Screen Replacement + Battery Replacement), multiple photo attachments, and multiple status log entries.
- **Insertion anomaly**: Cannot add a new repair service to the catalog without creating a repair ticket.
- **Update anomaly**: Changing a customer's phone number or a technician's specialization requires updating every historical ticket row.
- **Deletion anomaly**: Deleting a cancelled ticket could erase the only record of a customer, device, or service type.

---

## 2. First Normal Form (1NF)

**Rules applied**:
1. Eliminate repeating groups by moving multi-valued attributes into separate tables.
2. Ensure every attribute holds an atomic value.
3. Assign a unique primary key (`id` UUID) to every relation.

### Relations in 1NF
- `repair_tickets_1nf (ticket_id PK, request_number, customer_id, customer_name, customer_email, customer_phone, device_id, device_category, device_brand, device_model, problem_summary, problem_description, service_method, priority, status, preferred_date, address_fields...)`
- `ticket_services_1nf (ticket_id PK/FK, service_type_id PK, service_name, device_category, repair_type, estimated_price, quoted_price)`
- `ticket_attachments (id PK, ticket_id FK, file_url, file_name, uploaded_by, created_at)`
- `technician_assignments_1nf (id PK, ticket_id FK, technician_id, technician_name, employee_code, specialization, years_experience, assigned_by, assignment_status, assigned_at)`
- `repair_status_logs (id PK, ticket_id FK, updated_by, previous_status, new_status, remarks, created_at)`
- `appointments (id PK, ticket_id FK, technician_id, scheduled_date, scheduled_time, service_method, appointment_status, notes)`

---

## 3. Second Normal Form (2NF)

**Rules applied**:
1. Must already be in 1NF.
2. Eliminate **partial dependencies** where a non-key attribute depends on only part of a composite primary key.

### Partial Dependency Removed
In `ticket_services_1nf`, the composite key is `(ticket_id, service_type_id)`:
- `service_name`, `device_category`, `repair_type`, and `estimated_price` depend **only** on `service_type_id`, not on `ticket_id`.
- `quoted_price` depends on the full composite key `(ticket_id, service_type_id)`.

**Decomposition**:
- `service_types (id PK, service_name, device_category, repair_type, description, estimated_price, estimated_duration, is_active)`
- `ticket_services (id PK, ticket_id FK, service_type_id FK, quoted_price, UNIQUE(ticket_id, service_type_id))` — pure Many-to-Many (M:N) junction table.

---

## 4. Third Normal Form (3NF)

**Rules applied**:
1. Must already be in 2NF.
2. Eliminate **transitive dependencies** where a non-key attribute depends on another non-key attribute.

### Transitive Dependencies Removed
1. **Customer attributes in `repair_tickets`**:
   - `ticket_id -> customer_id -> {customer_name, customer_email, customer_phone}`
   - Separated into `profiles (id PK, full_name, email, phone_number, role, account_status, avatar_url, address...)`.
2. **Device attributes in `repair_tickets`**:
   - `ticket_id -> device_id -> {device_category, brand, model, serial_number}`
   - Separated into `devices (id PK, customer_id FK, device_category, brand, model, serial_number, description)`.
3. **Technician-only attributes in `profiles` / `technician_assignments`**:
   - Storing `employee_code`, `specialization`, `years_experience`, `working_days`, `work_start_time`, and `work_end_time` directly inside `profiles` would create sparse `NULL` values for all customers and admins, and would create a role-conditional dependency (`id -> role -> technician_fields`).
   - Separated into a 1:1 subtype table `technician_profiles (technician_id PK/FK -> profiles.id, employee_code, specialization, years_experience, is_available, working_days, work_start_time, work_end_time, bio)`.
   - `technician_assignments` now stores only foreign keys (`ticket_id`, `technician_id`, `assigned_by`) and assignment lifecycle attributes (`assignment_status`, `assigned_at`, `accepted_at`, `completed_at`).
4. **Operational & System Support Entities**:
   - `notifications (id PK, recipient_id FK, category, title, message, related_ticket_id FK, is_read, created_at)`
   - `contact_messages (id PK, full_name, email, subject, message, status, created_at)`
   - `platform_settings (id PK CHECK(id = 1), business_name, tagline, support_email, ...)`

---

## 5. Final 3NF Schema Verification

| Table | Primary Key | Foreign Keys | Normal Form |
| :--- | :--- | :--- | :--- |
| `profiles` | `id` | `id -> auth.users(id)` | 3NF |
| `technician_profiles` | `technician_id` | `technician_id -> profiles(id)` | 3NF |
| `devices` | `id` | `customer_id -> profiles(id)` | 3NF |
| `service_types` | `id` | None | 3NF |
| `repair_tickets` | `id` | `customer_id -> profiles(id)`, `device_id -> devices(id)` | 3NF |
| `ticket_services` | `id` (`UNIQUE(ticket_id, service_type_id)`) | `ticket_id -> repair_tickets(id)`, `service_type_id -> service_types(id)` | 3NF (M:N Junction) |
| `ticket_attachments` | `id` | `ticket_id -> repair_tickets(id)`, `uploaded_by -> profiles(id)` | 3NF |
| `technician_assignments` | `id` | `ticket_id -> repair_tickets(id)`, `technician_id -> profiles(id)`, `assigned_by -> profiles(id)` | 3NF |
| `repair_status_logs` | `id` | `ticket_id -> repair_tickets(id)`, `updated_by -> profiles(id)` | 3NF |
| `appointments` | `id` | `ticket_id -> repair_tickets(id)`, `technician_id -> profiles(id)` | 3NF |
| `notifications` | `id` | `recipient_id -> profiles(id)`, `related_ticket_id -> repair_tickets(id)` | 3NF |
| `contact_messages` | `id` | None | 3NF |
| `platform_settings` | `id` | None | 3NF |

Every non-key attribute across all 13 tables depends strictly on the key, the whole key, and nothing but the key.
