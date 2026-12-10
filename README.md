<div align="center">

# AYOSMATI<span style="color:#E68A1E;">.</span>

**Device Repair Request & Management System**

[![React](https://img.shields.io/badge/React-19-1A1A1A?style=flat-square&logo=react&logoColor=E68A1E)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-1A1A1A?style=flat-square&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-1A1A1A?style=flat-square&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-1A1A1A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-1A1A1A?style=flat-square&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)

*A full-stack, role-based device repair platform built for customers, certified technicians, and service center administrators.*

</div>

---

## Overview

**AYOSMATI** replaces manual repair slips and fragmented follow-ups with a unified cloud platform. Customers can submit structured repair requests with device photos, track live repair milestones via a unique ticket ID (`#AY-YYYY-NNN`), and receive real-time status notifications. Technicians manage incoming queues, log diagnostic notes, and configure weekly availability, while Administrators oversee operations, technician approvals, service catalogs, appointment calendars, and business analytics.

---

## Key Features

### Public Website & Guided Intake
- **Service Catalog**: Live-filtered repair catalog across 6 device categories (Smartphones, Laptops, Desktops, Tablets, Printers, Other Electronics).
- **6-Step Repair Request Wizard**: Guided submission flow capturing device specs, multi-select services (M:N), issue photos uploaded to Supabase Storage, contact details, service method, and geolocation/address pinning.
- **Public Repair Tracking**: Real-time ticket lookup by Request ID (`#AY-YYYY-NNN`) powered by a security-definer PostgreSQL RPC.

### Customer Portal (`/customer/*`)
- **Dashboard**: Live KPI overview (`Total Requests`, `Pending Review`, `Active Repairs`, `Completed`) and recent ticket activity.
- **My Requests**: Filterable repair history, uploaded photo gallery, and cancellation support for pending tickets.
- **Real-Time Notifications**: Live alerts powered by Supabase Realtime subscriptions.
- **Profile & Security**: Self-service contact/address updates and password management.

### Technician Portal (`/technician/*`)
- **Technician Dashboard**: Live availability toggle (`Available` / `Unavailable`), assignment metrics, today's active queue, and recent diagnostic logs.
- **Incoming Requests**: Searchable queue of pending/approved tickets with one-click job acceptance.
- **Repair Details & Workflow**: Full device/customer inspection, photo preview, status transition controls (`Accepted` → `In Progress` → `On Hold` → `Completed`), and immutable diagnostic remarks.
- **Weekly Schedule & Account**: 7-day appointment grid, customizable working days/shift hours, and verified profile management.

### Administrator Portal (`/admin/*`)
- **Executive Dashboard**: Real-time KPIs, 6-month repair trend area chart, device category donut chart, and CSV report exports.
- **Request Management**: Status-tabbed queue with technician assignment, priority controls, appointment scheduling, and rejection workflow.
- **Customer & Technician Management**: User directories with repair history, technician registration approval, and account activation/deactivation.
- **Service & Schedule Management**: Full CRUD for repair services and pricing, live availability switches, and interactive monthly appointment calendar.
- **Business Insights & System Configuration**: Grouped monthly performance charts, top device/issue analytics, technician completion metrics, PDF/CSV exports, and singleton platform configuration.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, React Router DOM v7 |
| **Styling & UI** | Tailwind CSS, Lucide React, Recharts |
| **Backend & Database** | Supabase (Managed PostgreSQL 15+) |
| **Authentication** | Supabase Auth (Email/Password, Role-Based Access Control) |
| **Security** | PostgreSQL Row Level Security (RLS) on all 13 tables + Security-Definer helpers |
| **File Storage** | Supabase Storage (`repair-attachments`, `avatars`) |
| **Deployment** | Vercel (with SPA rewrite configuration in `vercel.json`) |

---

## Database Architecture

The relational schema is normalized to **Third Normal Form (3NF)** across **13 tables**, including a strict 1:1 subtype table (`technician_profiles`) and an explicit Many-to-Many junction table (`ticket_services`).

- **SQL Scripts**:
  - [`supabase/schema.sql`](supabase/schema.sql) — Tables, constraints, indexes, and Storage buckets
  - [`supabase/functions.sql`](supabase/functions.sql) — Security-definer role helpers, auto-numbering (`AY-YYYY-NNN`), signup/audit triggers, tracking RPC, and analytics views
  - [`supabase/policies.sql`](supabase/policies.sql) — Least-privilege RLS policies for Customer, Technician, Admin, and Public roles
  - [`supabase/seed.sql`](supabase/seed.sql) — Default platform settings and 24 service catalog entries
- **Database Documentation**:
  - [`docs/normalization.md`](docs/normalization.md) — Step-by-step UNF → 1NF → 2NF → 3NF proof
  - [`docs/data-dictionary.md`](docs/data-dictionary.md) — Complete column-level specification
  - [`docs/erd/ayosmati.dbml`](docs/erd/ayosmati.dbml) & [`docs/erd/ayosmati-erd.svg`](docs/erd/ayosmati-erd.svg) — Entity-Relationship Diagram

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- A [Supabase](https://supabase.com) project

### 1. Clone & Install
```bash
git clone https://github.com/<your-username>/ayosmati.git
cd ayosmati
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project credentials:
```bash
cp .env.example .env
```
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

### 3. Provision the Database
In your Supabase Dashboard → **SQL Editor**, run the scripts in this exact order:
1. `supabase/schema.sql`
2. `supabase/functions.sql`
3. `supabase/policies.sql`
4. `supabase/seed.sql`

### 4. Start the Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com) (Framework Preset: **Vite**).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
4. Deploy. `vercel.json` is pre-configured to handle client-side React Router paths.
5. In Supabase → **Authentication → URL Configuration**, add your Vercel production domain to **Site URL** and **Redirect URLs**.

---

## Project Structure

```text
├── docs/
│   ├── erd/
│   │   ├── ayosmati.dbml          # dbdiagram.io schema definition
│   │   └── ayosmati-erd.svg       # Crow's Foot Entity-Relationship Diagram
│   ├── data-dictionary.md         # Attribute-level database dictionary
│   └── normalization.md           # UNF to 3NF normalization proof
├── supabase/
│   ├── schema.sql                 # 13 normalized 3NF tables + Storage buckets
│   ├── functions.sql              # Triggers, RPCs, role helpers, and views
│   ├── policies.sql               # Row Level Security (RLS) policies
│   └── seed.sql                   # Initial service catalog & platform settings
├── src/
│   ├── components/                # Common UI primitives & role-based layouts
│   ├── context/                   # AuthContext (Supabase session & profile sync)
│   ├── lib/                       # Supabase client configuration
│   ├── pages/                     # public/, auth/, customer/, technician/, admin/
│   ├── routes/                    # Role-guarded ProtectedRoute
│   ├── services/                  # Supabase CRUD modules (repair, tech, admin)
│   └── types/                     # Strict TypeScript database models
├── .env.example
├── vercel.json
└── package.json
```

---

## License

This project is intended for educational and portfolio demonstration purposes.
