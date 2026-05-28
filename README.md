# Student Application Workflow System

A workflow engine for a university admissions CRM. Built on the **MEAN stack** (MongoDB · Express · Angular · Node) — matching the GSP codebase — with clean architecture, config-driven state machines, RBAC, business rule guards, and a provider-abstracted AI assessment layer.

---

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Docker | any recent | runs the backend + Mongo |
| Node.js | **20.x or 22.13+** | only needed for the frontend, on the host |
| pnpm | **v9** (Node 20) or **v11** (Node 22.13+) | see note below |

## How to run

### 1. Start the backend + Mongo (Docker)

From the repo root:

```bash
docker compose up                # foreground, logs visible
# or
docker compose up -d             # detached
```

The backend is at `http://localhost:4000`. It waits for Mongo's healthcheck before starting, so there's no cold-start race.

### 2. Install frontend dependencies

In a second terminal, also from the repo root:

```bash
# Node 22.13+ users:
pnpm install

# Node 20 users (or anyone hitting an "ERR_UNKNOWN_BUILTIN_MODULE node:sqlite" error):
npx pnpm@9 install
```

### 3. Start the Angular dev server

```bash
pnpm dev:frontend
# Node 20:
npx pnpm@9 dev:frontend
```

The Angular CLI serves the app at `http://localhost:5173` and proxies `/api/*` to the backend container (see [frontend/proxy.conf.json](frontend/proxy.conf.json)).

Open `http://localhost:5173` and use the **persona switcher** in the header to act as AGENT / QA_OFFICER / ADMISSION_OFFICER / COUNSELLOR. The frontend's HTTP interceptor injects the right `x-user-id` / `x-user-role` headers on every request.

### 4. Stop everything

```bash
docker compose down              # stop containers, keep data
docker compose down -v           # stop and wipe Mongo data
```

---


## What gets started

| Service | Image | Port | Notes |
|---|---|---|---|
| `mongo` | `mongo:7` | `27017` | Healthcheck-gated. Data persisted in a named volume. |
| `backend` | built from `backend/Dockerfile` (target `dev`) | `4000` | Source bind-mounted; tsx watch for hot reload. |
| `frontend` | Angular CLI on the host | `5173` | `ng serve` with proxy to the backend. |

---

## Layout

```
backend/      Node + Express + Mongoose + TypeScript
  Dockerfile          Multi-stage: dev / build / prod
  src/
    config/             Workflow, actions, RBAC — single source of truth
    modules/
      application/      Aggregate root (model, repo, service, controller)
      workflow/         State-machine engine + rule engine
      action/           Contextual action engine
      auth/             RBAC + auth middleware
      ai/               Provider abstraction (Mock + OpenAI scaffold)
    shared/             Errors, logger, middleware, utils
    infrastructure/     DB connection
    app.ts              Express app factory
    server.ts           Bootstrap

frontend/     Angular 17 + Tailwind — single-page demo console (host)
  angular.json        Angular CLI workspace config
  proxy.conf.json     Proxies /api/* to backend:4000
  src/
    app/                Standalone components + services
      app.component.ts            Shell: header, persona, list, detail
      persona.service.ts          Signal-based current persona
      persona.interceptor.ts      Injects x-user-* headers
      api.service.ts              Typed HttpClient wrapper
      application-list.component.ts
      application-detail.component.ts
      create-application-form.component.ts
      persona-switcher.component.ts
      stage-badge.component.ts
      types.ts                    Mirror of backend domain types
    main.ts             bootstrapApplication entry
    index.html          <app-root />
    styles.css          Tailwind directives

docker-compose.yml      Mongo + backend; one command to bring everything up

---

## API surface (see [docs/API.md](docs/API.md) for full reference)

| Method | Path | Notes |
|---|---|---|
| `POST`   | `/applications`                    | AGENT only |
| `GET`    | `/applications`                    | AGENTs see own; others see all |
| `GET`    | `/applications/:id`                | |
| `POST`   | `/applications/:id/transition`     | Workflow + rule guards |
| `POST`   | `/applications/:id/actions`        | Contextual actions |
| `POST`   | `/applications/:id/notes`          | `REVIEW` notes are admission-officer only |
| `POST`   | `/applications/:id/documents`      | Mock upload |
| `GET`    | `/applications/:id/available-actions` | Drives UI grey-out states |
| `POST`   | `/applications/:id/assess`         | Trigger AI assessment |
| `GET`    | `/meta/workflow`                   | Inspect workflow config |
| `GET`    | `/meta/actions`                    | Inspect action config |
| `GET`    | `/meta/rbac`                       | Inspect RBAC policy |

All endpoints (except `/health` and `/meta/*`) require `x-user-id` and `x-user-role` headers.

---

## Using a real LLM (Gemini)

Default is the deterministic mock provider. To run actual Gemini assessments:

```bash
cp backend/.env.example backend/.env
# edit backend/.env:
#   AI_PROVIDER=gemini
#   GEMINI_API_KEY=...   (from https://aistudio.google.com/apikey)
#   GEMINI_MODEL=gemini-1.5-flash
docker compose up
```
<!-- 
`docker-compose.yml` loads `backend/.env` via `env_file:`. Verify Gemini is active by triggering an assessment — `provider: "gemini"` in the result means real, `"gemini:fallback"` means it failed and the safe-fallback fired.

Gemini uses **structured JSON output** (`responseSchema`) so the model returns data matching the `AssessmentResult` shape — no fragile prose parsing. Default model is `gemini-1.5-flash`.

Provider failures degrade gracefully: timeout + retry + safe `needs_manual_review` fallback live in `AIService`, so a flaky LLM never breaks a workflow transition.

--- -->