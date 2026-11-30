# G-Invoicer

G-Invoicer is a full-stack invoice builder. Its architecture maps to the diagram as follows:

- **Frontend:** React + Vite + TypeScript provides the invoice editor and communicates with the API.
- **Backend/API:** Node.js + Express exposes REST endpoints and handles authentication and invoice operations.
- **Security:** JWT authentication protects invoice routes; passwords are hashed with bcrypt. API request bodies are validated, rate limits protect API/auth endpoints, and exported invoice HTML escapes user-provided text. Admin routes require an admin role, and new accounts use expiring email-verification and password-reset links.
- **Database:** PostgreSQL stores users and invoices; Prisma provides schema management and database access.
- **Deployment:** Docker Compose runs the frontend, API, and PostgreSQL with a persistent data volume; GitHub Actions builds on pushes and pull requests.

Sentry error reporting is integrated and needs configured DSNs and alert rules before launch. WebSockets and frontend data caching are not included because the current invoice editor does not need real-time collaboration or server-state caching.

## Local development

1. Run `npm run install:all` from the project root.
2. Configure `server/.env` with your PostgreSQL `DATABASE_URL` and `JWT_SECRET`.
3. Apply the Prisma migrations from `server/` with `npx prisma migrate dev`.
4. Start the frontend and API together from the project root with `npm run dev`.

## Run with Docker Compose

1. Copy `.env.example` to `.env` and replace both placeholder secrets with unique values. Keep `POSTGRES_PASSWORD` URL-safe (letters and numbers). For the existing database volume, set it to the same password already used by `server/.env`.
2. If using the PostgreSQL container previously created for this project, stop it first with `docker stop invoicer-postgres`. Its data volume is reused by Compose.
3. Run `docker compose up --build` from the project root. The API waits for PostgreSQL, applies pending migrations, and then starts.
4. Open http://localhost:5173.

Without Resend credentials, local development prints verification and reset email previews to the API logs. Production requires Resend configuration and never uses this preview path.

The database persists in the `invoicer-postgres-data` Docker volume. `docker compose down` preserves the volume; do not use `docker compose down --volumes` unless you intend to delete the database.

## Admin access and local data inspection

The app includes a read-only admin dashboard for accounts with the `ADMIN` role. See [production admin access](#accounts-and-admin-access) for how to promote the first admin. On a machine running the local Docker database, an administrator can also inspect records directly. Open PowerShell in the project folder and connect:

```powershell
docker exec -it invoicer-postgres psql -U postgres -d invoice_sampler
```

For a database started with Docker Compose instead, use:

```powershell
docker compose exec db psql -U postgres -d invoice_sampler
```

List registered accounts without exposing password hashes:

```sql
SELECT "id", "name", "email", "createdAt"
FROM "User"
ORDER BY "createdAt" DESC;
```

List saved invoices and their account owners:

```sql
SELECT u."email", i."invoiceNumber", i."grandTotal", i."currency", i."updatedAt"
FROM "Invoice" AS i
JOIN "User" AS u ON u."id" = i."userId"
ORDER BY i."updatedAt" DESC;
```

Type `\q` to exit `psql`. Keep database credentials private. `User.password` contains bcrypt hashes and should never be displayed or shared.

### Where project data is stored

- Account records are in the PostgreSQL `"User"` table; saved invoices are in `"Invoice"`.
- With Docker, PostgreSQL writes to the persistent Docker volume `invoicer-postgres-data`. Docker manages the volume's physical disk location. `docker volume inspect invoicer-postgres-data` shows its mount details.
- `server/.env` supplies the database connection used by local development. In Docker Compose, the connection is assembled from the root `.env` values and the database data remains in the same named volume.
- Unsaved invoice edits are held in browser memory and are lost when the page is closed or refreshed. Only use **Save to Cloud** after signing in to persist an invoice.
- The browser stores the sign-in token and user summary in local storage; this is not the database and clearing browser storage signs the user out.

## Production deployment: Hetzner + Caddy

The production Compose file expects a separately managed PostgreSQL database and receives all deployment settings from the host environment. It does not publish PostgreSQL or the API ports. Caddy terminates HTTPS and forwards traffic to nginx; nginx forwards `/api/*` to Express.

1. Point the domain's DNS `A`/`AAAA` records at the server. Allow inbound ports 80 and 443 for Caddy and restrict SSH at the firewall.
2. Create `/etc/g-invoicer/production.env` outside the repository, owned by root with mode `0600`. Set `DOMAIN`, `DATABASE_URL`, `JWT_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `SENTRY_DSN`, `VITE_SENTRY_DSN`, and `BACKUP_DIR`. Use a production database URL with TLS and a database user limited to this application. Generate the JWT secret with `openssl rand -base64 48`; production startup rejects secrets shorter than 32 characters.
3. Configure `EMAIL_FROM` on a sender domain verified by Resend. Configure the two Sentry DSNs from your Sentry projects and create Sentry alert rules to notify the people responsible for operations. `VITE_SENTRY_DSN` is embedded into the browser bundle and is a public DSN, not a secret.
4. Install the systemd units from `ops/` under `/etc/systemd/system/`, then run `systemctl daemon-reload`, `systemctl enable --now g-invoicer.service`, `systemctl enable --now g-invoicer-healthcheck.timer`, and `systemctl enable --now g-invoicer-backup.timer`. The units use `--env-file /dev/null` so Compose will not fall back to a repository `.env` file.
5. Confirm `https://<DOMAIN>/health` returns `200`. The API health check runs `SELECT 1`; database failures return `503`. The container's health check monitors this endpoint.

`compose.yaml` remains the local development setup. `compose.prod.yaml` does not include a PostgreSQL container: keep `DATABASE_URL` pointed at the protected production database. Its startup command runs `prisma migrate deploy` before starting Express.

### Accounts and admin access

New accounts must verify their email before signing in. They can enter the 6-digit code from the email or use the verification link. Verification codes and links expire after 10 minutes and are stored hashed and single-use. Password-reset links expire after one hour. Authentication requests are limited to 10 attempts per 15-minute window per email address. Requests without an email address use the IP address as the fallback key. The Resend API key and verified sender are required in production. Existing accounts are kept verified by the migration so deployment does not lock out current users.

The admin API returns only user ID, name, email, creation date, and invoice count. To grant the first administrator, use a protected database session after registering and verifying that account:

```sql
UPDATE "User" SET "role" = 'ADMIN' WHERE "email" = 'admin@example.com';
```

The dashboard is visible only to an admin account, and the server independently checks the role on every `/api/admin/*` request.

### Backups and restore drills

The `g-invoicer-backup.timer` systemd unit runs `ops/backup-postgres.sh` daily. Set `BACKUP_DIR` to a mounted encrypted/off-site backup destination; do not use a directory only on the same server disk. The script creates a custom-format `pg_dump` and checks that it can be read. Configure backup retention at the off-site storage destination.

For a restore drill, configure `/etc/g-invoicer/restore-drill.env` with one `BACKUP_FILE` and a `RESTORE_DATABASE_URL` for a separate, empty test database. Then run `systemctl start g-invoicer-restore-drill.service`. The restore script refuses to overwrite a non-empty database and confirms the restored user and invoice tables exist. Repeat the drill periodically and keep the restore database separate from production.

### Tests, monitoring, and remaining launch work

GitHub Actions now provisions PostgreSQL, applies migrations, runs API integration tests for registration, email verification, login, reset, owner-scoped invoice CRUD, and admin response fields, audits server dependencies, and builds both apps. The server and browser report exceptions to Sentry when their configured DSN is present.

Before opening the service to live users, configure and verify the external database, Resend sender, Sentry projects, DNS/firewall, and off-site backup mount. Also publish privacy, retention, and support policies appropriate to your operating jurisdiction.
# Invoice-Generator
