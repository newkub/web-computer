# my-computer

Your machine, in the browser — a local dev hub.

[API References](#api-references) · [Development](#development) · [License](#license)

Repo: <https://github.com/newkub/web-computer>

## Contents

- [Introduction](#introduction) · [Features](#features) · [How it Works](#how-it-works) · [Get Started](#get-started) · [Usage](#usage) · [Configuration](#configuration) · [For Agents](#for-agents) · [API References](#api-references) · [Resources](#resources) · [Development](#development) · [License](#license)

## Introduction

**my-computer** is a single Bun process + SQLite + a static web build that turns your computer into a browsable control panel: machine stats & processes, network & ports, files, git repos, installed programs, data stores, logs, scheduled tasks, autostart, tunnels, a secrets vault, an HTTP playground with collections, a container marketplace, and an AI chat (devin, claude, aider, gemini, codex…) docked as a floating panel with markdown rendering. It still deploys self-hosted software four ways: catalog apps as [Docker Compose](https://docs.docker.com/compose/) stacks, your own **local git repos** or **git URLs** (auto-detected stack — bun/node/rust/go/python — run on the host or containerized with a generated Dockerfile), and **any container image** from Docker Hub / GHCR / private registries.

Coolify/Dokploy are full PaaS (Postgres + Redis + Traefik). CasaOS/Umbrel are appliance OSes. **my-computer is a single Bun process + SQLite + a static web build** that uses the task runner you already have to deploy the apps you actually run.

## Features

What the hub covers, mapped to the mechanism behind each surface.

| Feature | Description | Concept | Principle |
|---|---|---|---|
| Dashboard & Monitor | App stats, bulk start/stop/restart, live CPU/RAM/disk gauges, history sparklines, health pings | `app/` NSH pages over `/api/hub/*` | Read-mostly UI; every mutation goes through the API |
| Processes / Services / Ports | Process list with kill, Windows services, open ports and connections | OS APIs + `netstat` via `server/src/hub.ts` | Inspection first, actions explicit |
| Files / Clipboard+ | Real file manager (create/edit/delete/reveal) and clipboard history with paste transforms | `/api/hub/fs` read/write + `app/Clipboard.tsx` | Localhost-only, no auth — binds `127.0.0.1` |
| Git repos / Projects | Branch/dirty/commits per scanned repo, pull / commit / push; project scanner | `server/src/projects.ts` stack auto-detection | Detect, never guess — run plan stored on the app row |
| Data stores | sqlite/postgres/mysql files, read-only table browser + CSV export | Drizzle + libsql (`server/src/db.ts`) | Zero infra — one SQLite file |
| Quick actions / Power | Saved shell commands + `:trigger` text expanders, keep-awake, scheduled shutdown, server restart | ⌘K palette + `server/src/hub.ts` endpoints | Everything reachable from one palette |
| Text tools / Hosts | Case convert, encode/decode, hashing, UUIDs, timestamps; hosts-file editor with DNS flush | Static client transforms + `/api/hub` writes | Pure functions client-side where possible |
| Autostart / Programs / Env / Vault | Startup entries, installed apps, `.env` editor, AES-256-GCM secrets with `{{vault:KEY}}` templating | `server/src/` vault + env endpoints | Secrets encrypted at rest, templated into deploys |
| Jobs / Tasks / Alerts | Scheduled jobs, Windows scheduled tasks, alert log | `server/src/` schedulers + `app/Tasks.tsx` | OS-native schedulers, not a cron clone |
| Containers / Network / Tunnels | podman/docker management, adapters + ports + DNS flush, cloudflared quick tunnels | `mise.toml` tasks per app dir | Compose is the unit of deploy |
| Marketplace / Deploys | Catalog apps, local repos, git URLs, any container image | `shared/catalog.ts` + `server/src/materialize.ts` | Four deploy kinds, one run-plan pipeline |
| Chat | Floating dock panel, markdown agent replies, per-agent history, file context attach | `/api/hub/chat` SSE + `app/Chat.tsx` | Agents are pluggable CLIs, not a built-in model |

## How it Works

Deploy flow: catalog manifest → materialize → mise task → runner → SSE logs → reconciler keeps status honest.

1. Catalog manifest (`shared/catalog.ts`) defines image, port, env schema; source deploys are detected by `server/src/projects.ts` (stack, install / build / start commands, port guess, Dockerfile for the container fallback).
2. On deploy, `server/src/materialize.ts` writes `docker-compose.yml`, `.env`, `mise.toml` into `~/.my-computer/apps/<slug>/` (container kinds), or the run plan is stored on the app row (host-run kinds).
3. Container tasks spawn `mise run up` there; host-run apps spawn the start command via `server/src/runner.ts`. Every output line lands in the `logs` table and is pushed to SSE subscribers instantly.
4. A 20s reconciler (`refreshStatuses`) keeps `status` honest — container inspect when a daemon is up, runner liveness + TCP probe for host apps.

You can also drive everything from the CLI — each app dir is a normal mise project:

```bash
cd ~/.my-computer/apps/vaultwarden
mise run up
mise run logs
```

## Get Started

Prerequisites: Bun; container deploys additionally need `mise` + `docker` or `podman`, host-run deploys need the project's own toolchain (bun, cargo, go, python…).

```bash
git clone https://github.com/newkub/web-computer && cd web-computer
bun install
bun run db:push     # create tables in ./drizzle/db.sqlite
bun run app:build   # package the NSH web app -> app/.nsh/out/app
bun run start       # http://localhost:7400
```

Or for development:

```bash
bun run dev         # watch-mode API server on :7400
bun run app:dev     # NSH dev loop for the frontend
```

Open <http://localhost:7400> — or the pretty URL <https://computer.localhost> once the portless proxy is registered (`reconcileAliases` adds the `computer → 7400` route at boot). No login — the server binds to `127.0.0.1` only.

## Usage

Day-to-day surfaces: npm scripts, deployed-app CLI, landing/desktop builds.

### Scripts

| Script | What it does |
|---|---|
| `bun run dev` | Watch-mode API server on :7400 (`server/src/index.ts --watch`) |
| `bun run start` | Serve the built app on :7400 |
| `bun run app:dev` | NSH dev loop for the frontend |
| `bun run app:build` | Package the NSH web app → `app/.nsh/out/app` |
| `bun run app:desktop` | Package `app/desktop/Desktop.tsx` into a native Windows app |
| `bun run db:push` | `drizzle-kit push` — create/update SQLite tables |
| `bun run check` / `check:fix` | `vp check` — fmt + lint + type-aware typecheck |
| `bun run typecheck` | `vp check` |
| `bun run test` | `vp test run` — Vitest suite |
| `bun run build` | `vp check` + NSH web package |

### Deployed apps

Each deployed app lives in `~/.my-computer/apps/<slug>/` as a normal mise project — `mise run up` / `down` / `restart` / `upgrade` / `logs` / `status` wrap `docker|podman compose` for container kinds; host-run kinds store their run plan on the app row instead.

### Landing & desktop

- **Landing** — `landing/` is a standalone Solid + TanStack Router SPA (Vite build → `landing/dist/`), deployed to Cloudflare Pages at <https://my-computer.pages.dev>. `cd landing && bun install && bun run build` then `wrangler pages deploy dist --project-name=my-computer --branch=main`.
- **Desktop** — `bun run app:desktop` packages `app/desktop/Desktop.tsx` into a native Windows app (`my-computer.exe`, ~70 MB): WebView2 window on `localhost:7400`, system tray with open/start-at-login/quit, close-to-tray, and auto-spawn of the hub server when it isn't running.
- **Releases** — desktop zips are attached to GitHub releases (`gh release create vX.Y.Z path/to/my-computer.zip`); the landing download buttons point at `releases/latest/download/my-computer.zip`.

## Configuration

| Variable / file | Required | Purpose |
|---|---|---|
| `PORT` | no | API port (default `7400`, `server/src/index.ts`) |
| `MY_COMPUTER_ROOT` | no | Data dir override (default `~/.my-computer`, migrated automatically from `~/.deploy-self` on first run) |
| `DEPLOY_SELF_ROOT` | no | Legacy alias for `MY_COMPUTER_ROOT` |
| `.env.example` | no | Committed template — documents the optional vars; the hub needs none to run |
| `drizzle/` + `drizzle.config.ts` | no | Schema and `drizzle-kit` config for the local SQLite store |

## For Agents

- `.agents/` — agent report state for this workspace
- No repo-local `AGENTS.md` — agent rules come from the global store (`~/.agents/AGENTS.md` via the harness junction)
- Catalog additions are data-only: add an entry to `shared/catalog.ts` — image, host port, container port, env schema, optional extra compose YAML (volumes etc.). Community PRs welcome.

## API References

All under `/api`, no auth (localhost-only server). Highlights:

| API | Option | Description |
|---|---|---|
| `GET /api/apps` | `--` | App inventory |
| `GET /api/apps/:slug` | `--` | Single app detail |
| `GET /api/catalog` | `--` | Marketplace catalog entries |
| `POST /api/deploy` | `--` | Deploy — `kind`: `catalog`, `local`, `git`, or `image` |
| `GET /api/apps/:slug/logs` | `--` | Log history |
| `GET /api/apps/:slug/logs/stream` | `--` | SSE log stream |
| `/api/hub/*` | `--` | Machine endpoints: stats, processes, ports, network, fs (read/write/mkdir/delete/reveal), git (info/pull/commit/push), containers, services, tasks, autostart, env files, datastores, programs, secrets, aliases, tunnels, github, chat (SSE), `POST /hub/server/restart` |

## Resources

- [LICENSE](LICENSE) — MIT
- [Repo](https://github.com/newkub/web-computer) — source and issues
- [Landing](https://my-computer.pages.dev) — deployed landing site
- [.env.example](.env.example) — optional env template
- [landing/](landing/) — standalone Solid SPA source

## Development

```bash
bun run check       # vp check — fmt + lint + type-aware typecheck
bun run test        # vp test — Vitest suite
bun run build       # vp check + package NSH web app
bun run dev         # watch-mode API on :7400
bun run app:dev     # NSH dev loop for the frontend
```

| Task | Command |
|---|---|
| Typecheck/lint/format | `bun run check` (`vp check`) |
| Auto-fix check | `bun run check:fix` (`vp check --fix`) |
| Tests | `bun run test` (`vp test run`) |
| Dev server | `bun run dev` |
| Frontend dev | `bun run app:dev` |
| DB push | `bun run db:push` (`drizzle-kit push`) |
| Landing build | `cd landing && bun run build` |
| Mise tasks | `mise run dev` / `build` / `start` / `typecheck` / `db-push` (see `mise.toml`) |

Stack: [Elysia](https://elysiajs.com) on Bun (REST + SSE), [NSH](https://nsh.dev) frontend packaged to a static web build, Drizzle ORM + libsql (local SQLite), Vite+ (`vp`) for check/test. Real URL routes — `/`, `/marketplace`, `/projects`, `/netops`, `/expose`, `/sysview`, `/env`, `/data`, `/playground`, `/chat`, `/settings`, `/app/<slug>` (merged tabs + per-tab section customization in Settings).

## License

MIT — see [`LICENSE`](LICENSE).
