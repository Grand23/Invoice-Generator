# 🧾 G-Invoicer

**A full-stack commercial invoice builder with user accounts, cloud persistence, role-based admin controls, and automated production backups.**

G-Invoicer lets users create, customize, preview, and export clean HTML/PDF-ready invoices in the browser—and sign in to save and manage invoices securely in the cloud.

---

## ✨ Key Features

- **Interactive Invoice Editor:** Build invoices with instant browser state, line-item totals, currency formatting, and safe HTML export (user inputs are escaped to prevent XSS).
- **Secure Authentication:** JWT-based sessions, `bcrypt` password hashing, single-use 6-digit/link email verification (10-minute expiry), and expiring password resets (1-hour expiry).
- **Owner-Scoped Cloud Storage:** Signed-in users can save, retrieve, update, and delete only their own invoices in PostgreSQL.
- **Role-Based Admin Dashboard:** Dedicated `ADMIN` view enforced on every `/api/admin/*` endpoint, exposing only safe user summaries (ID, name, email, join date, and invoice count—never password hashes).
- **Production-Ready Operations:** Includes rate limiting, request body validation, Sentry error monitoring, GitHub Actions CI integration tests, and automated daily PostgreSQL backup/restore scripts.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, TypeScript |
| **Backend API** | Node.js, Express, TypeScript |
| **Database & ORM** | PostgreSQL, Prisma |
| **Auth & Email** | JWT, `bcrypt`, Resend |
| **Infrastructure & CI** | Docker, Docker Compose, Nginx, Caddy, GitHub Actions, Sentry |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    User([Browser Client]) -->|HTTPS| Caddy[Caddy Reverse Proxy]
    Caddy --> Nginx[Nginx Web Server]
    Nginx -->|Static Assets| UI[React + Vite App]
    Nginx -->|/api/*| API[Node.js + Express API]
    API --> Prisma[Prisma ORM]
    Prisma --> DB[(PostgreSQL)]
    API -.-> Resend[Resend Email]
    API -.-> Sentry[Sentry Monitoring]
    UI -.-> Sentry
