# AYOSMATI — FULL-STACK WEB APPLICATION DEVELOPMENT

## 1. PROJECT INTRODUCTION

Develop a complete, functional, responsive, full-stack web application called **AYOSMATI: Device Repair Request and Management System**.

AYOSMATI is a web-based platform that allows customers to request repairs for their electronic devices, technicians to receive and manage assigned repair jobs, and administrators to oversee the entire repair operation.

The system has THREE distinct user roles:

1. CUSTOMER
2. TECHNICIAN
3. ADMIN

All three roles must operate within one integrated application and share a centralized Supabase database. Each role must have its own dashboard, navigation, permissions, and functionalities.

This is an individual academic final project for Web Development and Database Management. The application must satisfy the technical and database requirements described in the provided Unified Final Project Guide.

---

# 2. PRIMARY UI/UX DESIGN REFERENCE

I am providing an exported PDF containing the actual AYOSMATI website designs.

IMPORTANT: Treat the uploaded PDF as the PRIMARY visual reference.

Before development, inspect every page, screenshot, and interface in the PDF.

Identify:
- Customer website and dashboard.
- Technician dashboard.
- Admin dashboard.
- Navigation bars and sidebars.
- Cards, tables, buttons, forms, and modals.
- Typography and color palette.
- Page spacing and layout.
- Component hierarchy.
- Responsive design direction.

DESIGN IMPLEMENTATION RULES:

1. Reproduce the provided designs as accurately as possible.
2. Do not redesign the website based on your own preferences.
3. Do not replace the existing layouts with generic dashboard templates.
4. Preserve the original typography, colors, spacing, and visual hierarchy.
5. Keep all three role interfaces visually consistent.
6. Use reusable components for elements shared across pages.
7. If a required functionality has no corresponding design, create a page or component that follows the existing visual language.
8. Do not remove any designed section without a valid technical reason.
9. Make all pages responsive without compromising the original desktop design.

The final application must visually resemble the uploaded PDF, not simply use it as inspiration.

---

# 3. REQUIRED TECHNOLOGY STACK

Use the following technologies:

FRONTEND:
- React.js
- Vite
- TypeScript
- Tailwind CSS
- React Router DOM
- Lucide React

BACKEND AND DATABASE:
- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Storage

DEVELOPMENT AND DEPLOYMENT:
- Git
- GitHub
- Vercel

Use modular architecture, reusable components, typed data models, and maintainable code.

Do not use localStorage as a replacement for the actual database.

All essential application records must be stored and retrieved through Supabase.

---

# 4. AUTHENTICATION AND ROLE-BASED ACCESS CONTROL

Implement complete authentication using Supabase Auth.

Required features:
- Customer registration.
- Login.
- Logout.
- Forgot password.
- Password reset.
- Session persistence.
- Protected routes.
- Role-based redirects.
- Account profile management.

ROLE REDIRECTION:

CUSTOMER:
Redirect to the Customer Dashboard.

TECHNICIAN:
Redirect to the Technician Dashboard.

ADMIN:
Redirect to the Admin Dashboard.

SECURITY REQUIREMENTS:

- Customers cannot access technician or admin routes.
- Technicians cannot access admin routes.
- Admins can manage the entire platform.
- Users must not be able to change their own role through ordinary profile updates.
- Only authorized administrators can create or activate technician accounts.
- Validate permissions through Supabase Row Level Security, not just frontend route protection.
- Never expose the Supabase service role key in frontend code.
- Never hardcode passwords, API secrets, or sensitive credentials.

---

# 5. CUSTOMER INTERFACE

Implement the public website and customer dashboard based on the uploaded PDF.

## A. PUBLIC WEBSITE NAVIGATION

Include:

- Home
- Services
- How It Works
- About Us
- Contact
- Sign In
- Request a Repair

## B. CUSTOMER DASHBOARD

Include:

- Dashboard
- My Repair Requests
- Request a Repair
- Repair Tracking
- Repair History
- Notifications
- My Profile
- Settings
- Logout

## C. CUSTOMER FUNCTIONALITIES

1. Register and log in.
2. Browse available device repair services.
3. View supported device categories.
4. Submit repair requests.
5. Select device category, brand, and model.
6. Describe device problems.
7. Upload device photos when necessary.
8. View submitted repair requests.
9. Track repair progress.
10. View assigned technician information where appropriate.
11. View repair history.
12. Receive notifications when repair statuses change.
13. Update personal profile information.

## D. CUSTOMER REPAIR REQUEST FORM

Create a structured repair request form containing:

DEVICE INFORMATION:
- Device category.
- Brand.
- Model.
- Device description.

PROBLEM INFORMATION:
- Repair category.
- Problem description.
- Uploaded photos (optional).

CUSTOMER INFORMATION:
- Customer name.
- Contact number.
- Email address.

REPAIR PREFERENCES:
- Preferred repair date.
- Additional instructions.

SUBMISSION:
- Review request.
- Confirm submission.
- Generate a unique repair request number.
- Display successful submission feedback.

Save all submitted data in Supabase.

---

# 6. TECHNICIAN INTERFACE

Create a separate technician dashboard based on the uploaded technician design.

## A. TECHNICIAN NAVIGATION

Include:

- Dashboard
- Repair Requests
- My Assigned Repairs
- Repair History
- My Schedule
- Notifications
- My Profile
- Settings
- Logout

## B. TECHNICIAN DASHBOARD

Display real database-driven statistics:

- Total Assigned Repairs.
- Pending Repairs.
- In Progress Repairs.
- Completed Repairs.

Additional sections:

- Today's Tasks.
- Upcoming Appointments.
- Recent Activities.
- Latest Assigned Repairs.

## C. TECHNICIAN FUNCTIONALITIES

1. Log in using an authorized technician account.
2. View repair jobs assigned by the administrator.
3. View customer and device information relevant to assigned jobs.
4. Review reported device problems.
5. Accept or acknowledge assignments.
6. Update repair progress.
7. Add repair notes and findings.
8. Record repair completion details.
9. View completed repair history.
10. Manage availability and schedule.
11. Receive new assignment notifications.
12. Update personal profile.

## D. REPAIR STATUS MANAGEMENT

Implement these statuses:

- Pending
- Approved
- Assigned
- Accepted
- In Progress
- On Hold
- Completed
- Rejected
- Cancelled

Status changes must be validated according to the workflow.

Technicians may update the status of their assigned repair jobs but must not assign jobs to themselves or modify unrelated customers' records.

Every important status update must be recorded in a repair status history table.

---

# 7. ADMIN INTERFACE

Create a separate administrative dashboard based on the uploaded admin design.

## A. ADMIN NAVIGATION

Include:

- Dashboard
- Repair Requests
- Customers
- Technicians
- Repair Services
- Appointments
- Reports & Analytics
- Notifications
- Settings
- Logout

## B. ADMIN DASHBOARD

Display real-time statistics from Supabase:

- Total Repair Requests.
- Pending Requests.
- Total Customers.
- Total Technicians.
- In Progress Repairs.
- Completed Repairs.

Additional sections:

- Repair Request Analytics.
- Recent Repair Requests.
- Technician Activity.
- Recent System Activities.
- Appointment Overview.

Do not use hardcoded dashboard statistics.

## C. REPAIR REQUEST MANAGEMENT

Administrators must be able to:

- View all repair requests.
- Search requests.
- Filter by status.
- Filter by device category.
- Filter by date.
- View complete request details.
- Approve or reject requests.
- Assign technicians.
- Set repair priority.
- Update appointment information.
- Monitor repair progress.
- View repair history.

## D. CUSTOMER MANAGEMENT

Implement:

- View customers.
- Search customers.
- View customer profiles.
- View customer repair history.
- Edit customer information when authorized.
- Activate or deactivate accounts.

## E. TECHNICIAN MANAGEMENT

Implement:

- Add technician accounts.
- View technicians.
- Search technicians.
- Edit technician information.
- Assign repair jobs.
- View technician specializations.
- Monitor technician availability.
- View technician repair history.
- Activate or deactivate technician accounts.

## F. REPAIR SERVICE MANAGEMENT

Implement:

- Create repair services.
- View available services.
- Edit service information.
- Delete or deactivate services.
- Manage device categories.
- Manage repair categories.
- Set estimated service prices.
- Manage service descriptions.

## G. APPOINTMENT MANAGEMENT

Implement:

- View appointments.
- Confirm appointments.
- Reschedule appointments.
- Cancel appointments.
- Assign technicians.
- Filter appointments by date and status.

## H. REPORTS AND ANALYTICS

Generate reports using actual database records.

Include:

- Total repair requests.
- Completed repairs.
- Cancelled repairs.
- Most requested devices.
- Most common repair problems.
- Technician workload.
- Monthly repair statistics.
- Customer registration statistics.

Include date filters and report export capabilities where practical.

---

# 8. DATABASE DESIGN — SUPABASE POSTGRESQL

This is one of the most important requirements of the academic project.

Design a properly normalized relational database in Third Normal Form (3NF).

The database must contain at least 5–6+ interrelated tables and at least one genuine Many-to-Many junction table.

Use the following proposed database structure as the starting point.

## PROPOSED DATABASE TABLES

### 1. profiles
Stores the account information for customers, technicians, and administrators.

Suggested columns:
- id (UUID, PK, references auth.users)
- full_name
- email
- phone_number
- role
- account_status
- created_at
- updated_at

Roles: customer, technician, admin.

### 2. devices
Stores registered customer device information.

Suggested columns:
- id (UUID, PK)
- customer_id (FK → profiles)
- device_category
- brand
- model
- description
- created_at

### 3. service_types
Stores the repair services available on AYOSMATI.

Suggested columns:
- id (UUID, PK)
- service_name
- device_category
- description
- estimated_price
- is_active
- created_at

### 4. repair_tickets
Stores customer repair requests.

Suggested columns:
- id (UUID, PK)
- request_number (UNIQUE)
- customer_id (FK → profiles)
- device_id (FK → devices)
- problem_description
- priority
- status
- preferred_date
- created_at
- updated_at

### 5. ticket_services
This is the required MANY-TO-MANY JUNCTION TABLE.

It connects repair tickets and service types.

Suggested columns:
- id (UUID, PK)
- ticket_id (FK → repair_tickets)
- service_type_id (FK → service_types)
- created_at

One repair ticket can contain multiple requested services, and one service type can appear in multiple repair tickets.

Enforce appropriate unique constraints to prevent duplicate service entries within the same ticket.

### 6. technician_assignments
Stores technician assignments for repair tickets.

Suggested columns:
- id (UUID, PK)
- ticket_id (FK → repair_tickets)
- technician_id (FK → profiles)
- assigned_by (FK → profiles)
- assigned_at
- assignment_status

### 7. repair_status_logs
Stores the history of repair status changes.

Suggested columns:
- id (UUID, PK)
- ticket_id (FK → repair_tickets)
- updated_by (FK → profiles)
- previous_status
- new_status
- remarks
- created_at

### 8. appointments
Stores scheduled repair appointments.

Suggested columns:
- id (UUID, PK)
- ticket_id (FK → repair_tickets)
- scheduled_date
- appointment_status
- notes
- created_at

You may introduce additional tables when necessary, such as repair attachments or notifications.

IMPORTANT DATABASE RULES:

- Verify all table relationships.
- Use appropriate primary and foreign keys.
- Apply NOT NULL constraints where required.
- Apply UNIQUE constraints where appropriate.
- Apply CHECK constraints for valid statuses, roles, and positive prices.
- Use appropriate ON DELETE CASCADE or ON DELETE RESTRICT behavior.
- Avoid duplicated information.
- Avoid storing multiple values in comma-separated columns.
- Avoid unnecessary calculated fields.
- Maintain referential integrity.
- Ensure the database is actually in 3NF.

Do not blindly implement the proposed structure if a better normalized relationship is needed. Explain and document your final design decisions.

---

# 9. REQUIRED DATABASE FEATURES

Implement all the following database requirements.

## A. NORMALIZATION

Document the normalization process:

- Unnormalized Form (UNF)
- First Normal Form (1NF)
- Second Normal Form (2NF)
- Third Normal Form (3NF)

Use the main repair request dataset as the normalization example.

Explain how repeating groups, partial dependencies, and transitive dependencies are eliminated.

## B. CROW'S FOOT ERD

Create a complete Crow's Foot Entity Relationship Diagram.

Include:

- All entities.
- Primary keys.
- Foreign keys.
- Attribute names.
- Data types.
- One-to-One relationships where applicable.
- One-to-Many relationships.
- Many-to-Many relationships.
- Exact cardinalities.

The diagram must match the actual Supabase schema.

Provide an exportable ERD source, preferably DBML or a diagrams.net file, alongside a high-resolution PNG or SVG.

## C. DATA DICTIONARY

Create a complete Data Dictionary containing:

- Table name.
- Column name.
- Data type.
- Primary key or foreign key designation.
- Nullability.
- Constraints.
- Description.

## D. ROW LEVEL SECURITY

Enable Row Level Security on EVERY application table.

Write explicit policies for appropriate SELECT, INSERT, UPDATE, and DELETE operations.

Expected access:

CUSTOMER:
- Can view their own profile.
- Can manage their own device records.
- Can submit repair requests.
- Can view their own repair requests.
- Can view relevant repair updates.
- Cannot view other customers' private information.

TECHNICIAN:
- Can view their own profile.
- Can view repair tickets assigned to them.
- Can view relevant customer and device information for assigned work.
- Can update their assigned repair progress.
- Can add repair notes and status history.
- Cannot access administrative operations.

ADMIN:
- Can manage customer accounts.
- Can manage technician accounts.
- Can manage all repair requests.
- Can assign technicians.
- Can manage repair services.
- Can manage appointments.
- Can access administrative reports.

Implement policies using auth.uid(), role checks, ownership checks, and assignment checks.

Avoid recursive RLS policy dependencies. Use carefully designed security-definer helper functions when necessary, with restricted execution permissions and a safe search_path.

Do not assume that hiding a page or button provides database security.

## E. ADVANCED SQL OBJECTS

Implement at least 1–2 meaningful SQL Views, Triggers, or Functions.

Suggested implementations:

1. Trigger + Function:
Automatically create a profile after successful Supabase Auth registration.

2. Dashboard Summary View:
Create a database view that summarizes repair requests by status.

Additional useful option:
Create an audit or status-history trigger for repair updates.

Document what each SQL object does.

---

# 10. CRUD FUNCTIONALITY

Implement complete Create, Read, Update, and Delete operations across the core application tables.

CUSTOMER:
- Create repair requests.
- Read personal repair requests.
- Update eligible request information.
- Cancel eligible requests.

TECHNICIAN:
- Read assigned repair tickets.
- Update repair statuses.
- Create repair notes or progress records.
- Read repair history.

ADMIN:
- Create and manage technicians.
- Manage customers.
- Create, edit, and deactivate services.
- Review and manage repair requests.
- Assign technicians.
- Manage appointments.

CRUD REQUIREMENTS:

- Use real Supabase database operations.
- Validate required fields.
- Display loading indicators.
- Display success messages.
- Display understandable error messages.
- Use confirmation dialogs before destructive actions.
- Prevent unauthorized modifications.
- Refresh affected data after successful operations.

Do not create buttons that only look functional. Every interactive element must perform its intended action.

---

# 11. SEARCH AND FILTERING

Implement working search and filtering backed by Supabase queries.

Include:

- Search by repair request number.
- Search by customer name.
- Search by device brand or model.
- Filter by repair status.
- Filter by device category.
- Filter by assigned technician.
- Filter by date range.

Provide appropriate empty states when no results are found.

---

# 12. NOTIFICATION SYSTEM

Create a database-backed notification system.

Notifications should be generated for important events:

CUSTOMER:
- Repair request submitted.
- Request approved or rejected.
- Technician assigned.
- Repair started.
- Repair completed.
- Appointment updated.

TECHNICIAN:
- New repair assignment.
- Assignment changes.
- Appointment updates.

ADMIN:
- New repair request.
- New customer registration.
- Technician activity.
- Repair completion.

Use Supabase Realtime where appropriate, but ensure that database records remain the source of truth.

---

# 13. UI/UX AND RESPONSIVE DESIGN

Follow the uploaded PDF throughout the application.

Additional requirements:

- Desktop optimization at 1280px and above.
- Mobile optimization at 375px.
- Tablet compatibility.
- No horizontal overflow.
- No overlapping elements.
- Consistent typography.
- Consistent component styling.
- Functional navigation.
- Responsive tables.
- Mobile-friendly forms.
- Accessible form labels.
- Clear loading states.
- Clear empty states.
- Error and success feedback.
- Confirmation dialogs.

Do not sacrifice the original design to make the layout responsive. Adapt the existing design carefully.

---

# 14. PROJECT FOLDER STRUCTURE

Organize the project professionally.

Suggested structure:

src/
  components/
    common/
    layout/
    forms/
    tables/
    dashboard/

  pages/
    public/
    customer/
    technician/
    admin/
    auth/

  layouts/
    PublicLayout.tsx
    CustomerLayout.tsx
    TechnicianLayout.tsx
    AdminLayout.tsx

  contexts/
    AuthContext.tsx

  hooks/

  services/
    authService.ts
    repairService.ts
    customerService.ts
    technicianService.ts
    adminService.ts

  lib/
    supabase.ts

  types/

  routes/

  utils/

supabase/
  schema.sql
  policies.sql
  functions.sql
  seed.sql

docs/
  erd/
  data-dictionary.md
  normalization.md

README.md

You may adjust the structure if necessary, but maintain clear separation of concerns.

---

# 15. GITHUB VERSION CONTROL

This is a mandatory academic requirement.

Create a dedicated GitHub repository.

Maintain at least 15 meaningful incremental commits.

Suggested commit progression:

1. Initial React + Vite project setup.
2. Configure Tailwind CSS and design system.
3. Implement public website layout.
4. Implement customer dashboard.
5. Implement technician dashboard.
6. Implement admin dashboard.
7. Configure Supabase connection.
8. Implement authentication.
9. Implement role-based routing.
10. Create database schema and relationships.
11. Implement RLS policies.
12. Implement customer repair request CRUD.
13. Implement technician assignment and status updates.
14. Implement admin management features.
15. Implement search and filtering.
16. Implement dashboard analytics.
17. Implement notifications.
18. Complete responsive layouts.
19. Testing and bug fixes.
20. Production deployment preparation.

IMPORTANT:
- Make genuine commits as development progresses.
- Do not create fake commits or artificially manipulate commit dates.
- Never commit .env files, passwords, or service role keys.
- Include a complete .gitignore.

---

# 16. VERCEL DEPLOYMENT

Prepare the application for deployment to Vercel.

Requirements:

- Connect the GitHub repository.
- Configure production environment variables.
- Configure Supabase authentication redirect URLs.
- Configure React Router SPA rewrites if using Vite.
- Verify all nested routes work after refresh.
- Verify authentication works in production.
- Verify database operations work in production.
- Verify RLS policies remain enabled.
- Test the live application on desktop and mobile.

Use environment variables:

VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY

Never expose the Supabase service role key in client-side code.

---

# 17. TESTING AND QUALITY ASSURANCE

Before considering the project complete, test all three roles independently.

CUSTOMER TESTING:
- Registration.
- Login.
- Submit repair request.
- View repair requests.
- Track repair status.
- View repair history.
- Update profile.

TECHNICIAN TESTING:
- Login.
- View assigned requests.
- View repair details.
- Update repair status.
- Add repair notes.
- View repair history.

ADMIN TESTING:
- Login.
- View dashboard statistics.
- Manage customers.
- Manage technicians.
- Manage repair requests.
- Assign technicians.
- Manage services.
- Manage appointments.
- View reports.

DATABASE TESTING:
- Verify all relationships.
- Verify foreign keys.
- Verify constraints.
- Verify normalization.
- Verify M:N junction table.
- Verify RLS for all tables.
- Verify SQL Views and Triggers.
- Verify unauthorized access is blocked.

RESPONSIVE TESTING:
- 375px mobile.
- Tablet.
- 1280px desktop.
- Larger desktop screens.

Do not claim a feature is complete until it has been tested.

---

# 18. REQUIRED PROJECT DELIVERABLES

Prepare the following deliverables:

WEB DEVELOPMENT:
- Complete React + Vite application.
- Three functional user roles.
- Working authentication.
- Role-based access control.
- Complete CRUD workflows.
- Search and filtering.
- Functional dashboards.
- Responsive layouts.
- GitHub repository.
- README.md.
- Live Vercel URL.

DATABASE MANAGEMENT:
- Supabase PostgreSQL database.
- schema.sql.
- RLS policies.
- SQL Views, Triggers, or Functions.
- Crow's Foot ERD.
- Normalization documentation.
- Complete Data Dictionary.
- Realistic anonymized seed data.

ACADEMIC DOCUMENTATION:
- Project overview.
- Problem statement and objectives.
- System features.
- User roles and permissions.
- Database design.
- ERD.
- Normalization proof.
- Data Dictionary.
- SQL implementation.
- Screenshots of implemented interfaces.
- Testing documentation.
- AI-use disclosure.

Follow the separate book-bound documentation template and formatting requirements provided by the instructor. Do not invent missing academic information.

---

# 19. DEVELOPMENT WORKFLOW — FOLLOW THIS ORDER

Do not attempt to build everything in one uncontrolled code-generation step.

Follow these milestones:

PHASE 1 — DESIGN ANALYSIS
- Inspect the uploaded PDF.
- Identify all pages.
- Map each page to its corresponding role.
- Identify reusable components.
- Prepare a design implementation checklist.
- Confirm missing pages and necessary additions.

PHASE 2 — DATABASE DESIGN
- Design the relational database.
- Verify 3NF.
- Create the M:N junction table.
- Define PKs, FKs, and constraints.
- Prepare the Crow's Foot ERD.
- Write schema.sql.
- Implement RLS policies.
- Implement SQL Views and Triggers.

PHASE 3 — PROJECT SETUP
- Initialize React + Vite.
- Configure TypeScript.
- Configure Tailwind CSS.
- Install dependencies.
- Connect Supabase.
- Establish the folder structure.

PHASE 4 — FRONTEND DEVELOPMENT
- Build the public website.
- Build the customer interface.
- Build the technician interface.
- Build the admin interface.
- Match all uploaded PDF designs.

PHASE 5 — FUNCTIONAL DEVELOPMENT
- Implement authentication.
- Implement role-based routing.
- Connect database operations.
- Implement CRUD.
- Implement technician assignment.
- Implement repair tracking.
- Implement search and filtering.
- Implement notifications.
- Implement dashboard analytics.

PHASE 6 — TESTING
- Test all three roles.
- Test database permissions.
- Test CRUD operations.
- Test search and filtering.
- Test responsive layouts.
- Fix bugs and errors.

PHASE 7 — DEPLOYMENT
- Push the completed code to GitHub.
- Maintain at least 15 meaningful commits.
- Configure Vercel.
- Configure Supabase production URLs.
- Test the deployed application.

---

# 20. IMPORTANT FINAL INSTRUCTIONS

1. The uploaded AYOSMATI PDF is the primary design reference.
2. The instructor's Unified Final Project Guide is the authority for technical and academic requirements.
3. All three roles must be implemented as real, functional user roles.
4. The system must use one centralized Supabase database.
5. All application tables must have appropriate RLS protection.
6. Do not use fake dashboard statistics in the final implementation.
7. Do not use hardcoded sample records as a substitute for database operations.
8. Use realistic anonymized seed data for demonstrations.
9. Do not leave unfinished buttons, forms, or navigation links.
10. Do not skip database normalization or the required junction table.
11. Do not expose confidential keys.
12. Do not falsely claim that deployment, testing, or integration is complete.

If an external configuration or account authorization is required, explain exactly what I need to do.

If a requirement is unclear, explain the issue before making a major architectural decision.

Prioritize code quality, database integrity, security, design accuracy, and full functionality.

**FINAL GOAL: Deliver a complete, working, database-driven AYOSMATI Device Repair Request and Management System that faithfully follows my uploaded UI/UX PDF and satisfies the Unified Final Project Guide for both Web Development and Database Management.**