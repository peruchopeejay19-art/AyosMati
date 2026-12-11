<div align="center">

# AYOSMATI.

### Device Repair Request & Management System

[![React](https://img.shields.io/badge/React-19-1A1A1A?style=for-the-badge&logo=react&logoColor=E68A1E)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-1A1A1A?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-1A1A1A?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-1A1A1A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-1A1A1A?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-1A1A1A?style=for-the-badge&logo=vercel&logoColor=FFFFFF)](https://vercel.com/)

A full-stack, role-based device repair platform built for **Customers**, **Technicians**, and **Administrators** — powered by React, TypeScript, and Supabase PostgreSQL with strict Row Level Security.

[Overview](#-overview) · [Architecture](#-system-architecture) · [Features](#-features-by-role) · [Database](#-database-design--security) · [Quick Start](#-quick-start) · [Deployment](#-deployment)

</div>

---

## Overview

Traditional device repair shops rely on paper slips, manual spreadsheets, and endless follow-up calls. **AYOSMATI** streamlines the entire repair lifecycle into a single real-time cloud platform:

- **Customers** submit structured repair requests with device photos, track progress live via a unique ticket code (`#AY-YYYY-NNN`), and receive real-time status notifications.
- **Technicians** manage incoming queues, log diagnostic notes, update repair milestones, and control their weekly shift availability.
- **Administrators** oversee operations with live KPI dashboards, approve technician accounts, assign tickets, manage the service catalog & pricing, coordinate appointments, and export analytics reports.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client ["Frontend SPA (React 19 + TypeScript + Vite)"]
        PUB["Public Website & 6-Step Wizard"]
        CUST["Customer Portal (/customer)"]
        TECH["Technician Portal (/technician)"]
        ADM["Admin Portal (/admin)"]
    end

    subgraph Supabase ["Supabase Backend-as-a-Service"]
        AUTH["Supabase Auth (RBAC)"]
        API["PostgREST API + RPC"]
        RLS["Row Level Security (13 Tables)"]
        RT["Realtime Subscriptions"]
        STG["Storage (repair-attachments, avatars)"]
        DB[("PostgreSQL 15+ (3NF Schema)")]
    end

    PUB & CUST & TECH & ADM --> AUTH
    PUB & CUST & TECH & ADM --> API
    CUST & ADM --> RT
    PUB & TECH --> STG
    API --> RLS --> DB
    AUTH --> DB
```

---

## Features by Role

| Portal | Route Prefix | Core Capabilities |
| :--- | :--- | :--- |
| **Public Website** | `/` | Landing page, live service catalog, How It Works, About Us, Contact form, 6-step repair wizard, public ticket tracker |
| **Customer Portal** | `/customer/*` | Live KPI dashboard, repair history, photo previews, ticket cancellation, realtime notifications, profile & password settings |
| **Technician Portal** | `/technician/*` | Live availability toggle, incoming queue acceptance, status workflow + diagnostic logs, completed archive, 7-day schedule & shift settings |
| **Admin Portal** | `/admin/*` | Analytics charts (Recharts), request triage & technician assignment, customer & technician directories, service catalog CRUD, calendar, business insights, CSV/PDF export, system settings |

<details>
<summary><strong>Explore detailed module breakdown</strong></summary>

### Public Website & Guided Intake
- **Service Catalog (`/services`)**: Real-time search and filtering across 6 device categories (*Smartphones, Laptops, Desktops, Tablets, Printers, Other Electronics*).
- **6-Step Repair Request Wizard (`/request-repair`)**: Captures device metadata, multi-select services (M:N), issue photos uploaded to Supabase Storage, contact details, service method (*Drop-off*, *Technician Visit*, *Pickup & Delivery*), and geolocation/address pinning.
- **Public Repair Tracking (`/track`)**: Live 4-stage visual stepper and immutable status timeline queried by Request ID (`#AY-YYYY-NNN`) via a security-definer RPC.

### Customer Portal (`/customer/*`)
- **Dashboard**: Real-time counts for *Total*, *Pending Review*, *Active Repairs*, and *Completed* tickets.
- **My Requests**: Filterable ticket list with detail panel, uploaded photo gallery, and cancellation for pending tickets.
- **Notifications**: Supabase Realtime-backed notification feed with unread badges and mark-all-read controls.

### Technician Portal (`/technician/*`)
- **Dashboard**: Live `Available` / `Unavailable` switch, assignment KPIs, today's queue, and recent diagnostic logs.
- **Incoming Requests**: Searchable queue of pending/approved requests with one-click job acceptance.
- **Repair Details (`/technician/repairs/:ticketId`)**: Full device/customer view, photo inspection, status transition controls (`Accepted` → `In Progress` → `On Hold` → `Completed`), and diagnostic notes.
- **Schedule & Account**: 7-day calendar view, customizable working days & shift hours, and verified profile management.

### Administrator Portal (`/admin/*`)
- **Executive Dashboard**: 6-month repair trend area chart, device category donut chart, live KPIs, and one-click CSV report export.
- **Request Management**: Status-tabbed queue with technician assignment, priority controls, appointment scheduling, and rejection workflow.
- **Customer & Technician Management**: Searchable directories, per-customer repair history, technician registration approval, and account activation/deactivation.
- **Service & Schedule Management**: Full CRUD for repair services and pricing with live availability switches, plus an interactive monthly appointment calendar.
- **Business Insights & System Configuration**: Grouped monthly performance bar charts, top device/issue analytics, technician completion metrics, PDF/CSV export, and singleton platform settings.

</details>

---

## Database Design & Security

The PostgreSQL schema is normalized to **Third Normal Form (3NF)** across **13 tables**, eliminating update/insertion anomalies and enforcing referential integrity at the database layer.

### Key Schema Highlights
- **3NF Subtype Separation**: Technician-only attributes (`employee_code`, `specialization`, `years_experience`, `working_days`, shift times) live in `technician_profiles` (1:1 with `profiles`), preventing sparse `NULL` columns for customers and admins.
- **Many-to-Many Junction**: `ticket_services` links `repair_tickets` ↔ `service_types` with a composite `UNIQUE(ticket_id, service_type_id)` constraint and price snapshot (`quoted_price`).
- **Automated Triggers**:
  - `handle_new_user()` syncs `auth.users` into `profiles` (and creates pending `technician_profiles` for technician signups).
  - `generate_request_number()` auto-assigns human-readable tracking IDs (`AY-YYYY-NNN`).
  - `log_repair_ticket_events()` writes an immutable audit entry to `repair_status_logs` and dispatches in-app `notifications` on every status transition.

### Row Level Security (RLS) Matrix

| Role | `repair_tickets` | `devices` | `service_types` | `profiles` | `platform_settings` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Public (Anon)** | RPC tracking only | — | Read active | — | Read |
| **Customer** | Own tickets (CRUD pending) | Own devices | Read active | Own profile | Read |
| **Technician** | Assigned + incoming queue | Assigned tickets | Read active | Own + assigned customers | Read |
| **Admin** | Full access | Full access | Full CRUD | Full access | Full access |

### Database Artifacts & Documentation
- **SQL Scripts**: [`schema.sql`](supabase/schema.sql) · [`functions.sql`](supabase/functions.sql) · [`policies.sql`](supabase/policies.sql) · [`seed.sql`](supabase/seed.sql)
- **Academic & Design Docs**: [3NF Normalization Proof](docs/normalization.md) · [Data Dictionary](docs/data-dictionary.md) · [DBML Source](docs/erd/ayosmati.dbml) · [Crow's Foot ERD (SVG)](docs/erd/ayosmati-erd.svg)

---

## Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Core Frontend** | React 19, TypeScript 5.7, Vite 6, React Router DOM v7 |
| **UI & Visualization** | Tailwind CSS 3.4, Lucide React, Recharts |
| **Backend & Database** | Supabase (PostgreSQL 15+, Auth, Storage, Realtime) |
| **Deployment** | Vercel (`vercel.json` SPA rewrites) |

---

## Quick Start

### Prerequisites
- **Node.js** `18+` and **npm**
- A [Supabase](https://supabase.com) account & project

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/<your-username>/ayosmati.git
cd ayosmati
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Supabase project URL and public anon key:
```bash
cp .env.example .env
```
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key-here
```

### 3. Provision the Supabase Database
In your Supabase Dashboard → **SQL Editor**, run the SQL scripts in this exact order:
1. `supabase/schema.sql`
2. `supabase/functions.sql`
3. `supabase/policies.sql`
4. `supabase/seed.sql`

### 4. Promote Your First Admin Account
Register an account at `/register`, then run in the Supabase SQL Editor:
```sql
UPDATE public.profiles
SET role = 'admin', account_status = 'active'
WHERE email = 'your-admin-email@example.com';
```

### 5. Launch the Development Server
```bash
npm run dev
```
Visit `http://localhost:5173`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run build` | Type-check and compile the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Deployment

This project is pre-configured for **Vercel** with SPA routing support via [`vercel.json`](vercel.json):

1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com) (Framework Preset: **Vite**).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
4. Deploy and copy your live Vercel URL.
5. In Supabase → **Authentication → URL Configuration**, add your production domain to **Site URL** and `https://your-domain.vercel.app/**` to **Redirect URLs**.

---

## Project Structure

```text
ayosmati/
├── docs/
│   ├── erd/
│   │   ├── ayosmati.dbml              # dbdiagram.io schema source
│   │   └── ayosmati-erd.svg           # Crow's Foot Entity-Relationship Diagram
│   ├── data-dictionary.md             # Table & column specification
│   └── normalization.md               # UNF → 1NF → 2NF → 3NF proof
├── supabase/
│   ├── schema.sql                     # 13 normalized tables + Storage buckets
│   ├── functions.sql                  # Triggers, RPCs, role helpers & views
│   ├── policies.sql                   # Row Level Security (RLS) policies
│   └── seed.sql                       # Service catalog & default settings
├── src/
│   ├── components/
│   │   ├── common/                    # BrandLogo, StatusBadge, KpiCard, EmptyState, Toast
│   │   └── layout/                    # PublicLayout, CustomerLayout, TechnicianLayout, AdminLayout
│   ├── context/                       # AuthContext (session + profile sync)
│   ├── lib/                           # Supabase client initialization
│   ├── pages/
│   │   ├── public/                    # Home, Services, HowItWorks, AboutUs, Contact, RequestRepair, Track
│   │   ├── auth/                      # SignIn, Register, Forgot/Reset Password, Technician Auth
│   │   ├── customer/                  # Dashboard, MyRequests, Notifications, Profile
│   │   ├── technician/                # Dashboard, Incoming, MyRepairs, Details, Completed, Schedule, Account
│   │   └── admin/                     # Dashboard, Requests, Customers, Techs, Services, Schedules, Insights, Updates, Settings
│   ├── routes/                        # ProtectedRoute (RBAC & account status guard)
│   ├── services/                      # repairService, technicianService, adminService
│   └── types/                         # Strict TypeScript database interfaces
├── .env.example
├── vercel.json
└── package.json
```

---

## Security Practices

- **Zero exposed secrets**: Only the public `VITE_SUPABASE_ANON_KEY` is used client-side; `service_role` keys are never referenced.
- **Database-enforced authorization**: All role restrictions are enforced by PostgreSQL RLS policies, not just frontend route guards.
- **Technician vetting**: Newly registered technicians default to `account_status = 'pending'` until explicitly approved by an Administrator.
- **Safe public tracking**: Unauthenticated tracking uses a narrow `SECURITY DEFINER` RPC exposing only non-sensitive ticket status fields.

---

## License

This project is licensed under the **MIT License** — see the repository for details.

im adding this in vercel

