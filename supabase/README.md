# Supabase Local Development

## System Requirements

- **Docker Desktop** (macOS) or **Docker Engine + Docker Compose** (Linux)
  - Minimum 7 GB RAM allocated to Docker
  - Your user must be in the `docker` group (Linux: `sudo usermod -aG docker $USER`)
- **Node.js** 18+ and npm

## Quick Start

```bash
# Install the Supabase CLI (from this directory)
npm install

# Start all local services
npx supabase start
```

First run downloads Docker images (~2-3 minutes). Subsequent starts take ~10-20 seconds.

## Services

| Service  | URL                                                           |
|----------|---------------------------------------------------------------|
| API      | http://127.0.0.1:54321                                       |
| Studio   | http://127.0.0.1:54323                                       |
| Database | postgresql://postgres:postgres@127.0.0.1:54322/postgres      |
| Mailpit  | http://127.0.0.1:54324                                       |

Run `npx supabase status` to see all URLs and API keys.

## Commands

```bash
npx supabase start              # Start all services
npx supabase stop               # Stop all services
npx supabase status             # Show service URLs and API keys
npx supabase db reset           # Drop DB, re-run migrations + seed
npx supabase migration new NAME # Create a new migration file
```

## Database Schema

Three tables in the `public` schema, all with Row-Level Security enabled:

- **profiles** — user display name and role (buyer/seller/admin)
- **lots** — auction items with status (draft/active/closed)
- **bids** — offers placed on active lots

## Seed Data

The seed script (`seed.sql`) runs automatically on `npx supabase start` (first time) and every `npx supabase db reset`. It resets the database to a known state with:

- 5 users (2 sellers, 2 buyers, 1 admin)
- 6 lots (mix of draft, active, closed)
- 10 bids on active lots

### Test Users

| Email              | Role   | Password    |
|--------------------|--------|-------------|
| seller1@test.local | seller | password123 |
| seller2@test.local | seller | password123 |
| buyer1@test.local  | buyer  | password123 |
| buyer2@test.local  | buyer  | password123 |
| admin@test.local   | admin  | password123 |

Email confirmation is disabled — all users can sign in immediately.

## Troubleshooting

**Docker permission denied** — Add yourself to the docker group:
```bash
sudo usermod -aG docker $USER
newgrp docker
```

**Port conflicts** — Check what's using the port and stop it, or edit `config.toml`:
```bash
lsof -i :54321
```

**Low memory** — Increase Docker's memory limit to at least 7 GB in Docker Desktop settings.

**Bad state** — Full clean restart:
```bash
npx supabase stop --no-backup
npx supabase start
```
