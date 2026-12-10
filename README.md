# my-computer

Your machine, in the browser — a local dev hub.

**my-computer** is a single Bun process + SQLite + a static web build that
turns your computer into a browsable control panel: machine stats & processes,
network & ports, files, git repos, installed programs, data stores, logs,
scheduled tasks, autostart, tunnels, a secrets vault, an HTTP playground with
collections, a container marketplace, and an AI chat (devin, claude, aider,
gemini, codex…) docked as a floating panel with markdown rendering. It still
deploys self-hosted software four ways: catalog apps as
[Docker Compose](https://docs.docker.com/compose/) stacks, your own **local
git repos** or **git URLs** (auto-detected stack — bun/node/rust/go/python —
run on the host or containerized with a generated Dockerfile), and **any
container image** from Docker Hub / GHCR / private registries.

Repo: <https://github.com/newkub/web-computer>

## Why

Coolify/Dokploy are full PaaS (Postgres + Redis + Traefik). CasaOS/Umbrel are
appliance OSes. **my-computer is a single Bun process + SQLite + a static web
build** that uses the task runner you already have to deploy the apps you
actually run.

## Stack

- **[Elysia](https://elysiajs.com) on Bun** — REST API + SSE log streaming
- **[NSH](https://nsh.dev)** — native-feeling TSX frontend, packaged to a
  static web build (WASM runtime)
- **Drizzle ORM + libsql** — local SQLite, zero infra
- **mise** — containerized apps live in `~/.my-computer/apps/<slug>/` with a
  generated `mise.toml` (`up` / `down` / `restart` / `upgrade` / `logs` /
  `status` tasks wrapping `docker|podman compose`)
- **Vite+ (`vp`)** — fmt + lint + type-aware typecheck (`vp check`) and tests
  (`vp test`, Vitest)
- Real URL routes — `/`, `/marketplace`, `/projects`, `/netops`, `/expose`,
  `/sysview`, `/env`, `/data`, `/playground`, `/chat`, `/settings`,
  `/app/<slug>` (merged tabs + per-tab section customization in Settings)

## Quick start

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

Open <http://localhost:7400> — or the pretty URL
<https://computer.localhost> once the portless proxy is registered
(`reconcileAliases` adds the `computer → 7400` route at boot). No login — the
server binds to `127.0.0.1` only. Container deploys need `mise` + a runtime
(`docker` or `podman`); host-run deploys need the project's own toolchain
(bun, cargo, go, python…).

## What's inside

- **Dashboard** — app stats, bulk start/stop/restart, machine widgets,
  crash notifications
- **Monitor** — live CPU/RAM/disk gauges, history sparklines, app health pings
- **Processes / Services / Ports** — process list with kill, Windows services,
  open ports and connections
- **Files / Clipboard+** — real file manager (create/edit/delete/reveal) and a
  clipboard manager with history search + paste transforms (JSON/base64/URL/case)
- **Git repos / Projects** — branch/dirty/commits per scanned repo, pull /
  commit / push; project scanner
- **Data stores** — sqlite/postgres/mysql files, read-only table browser +
  CSV export
- **Quick actions** — saved shell commands + `:trigger` text expanders, all
  reachable from the ⌘K palette
- **Power** — keep-awake toggle, scheduled shutdown/restart/hibernate/logoff,
  server restart
- **Text tools** — case convert, encode/decode, hashing, UUIDs, timestamps
- **Hosts** — hosts-file editor with save, DNS flush and reveal
- **Autostart / Programs** — startup entries with disable toggles, installed apps
- **Env / Vault** — `.env` files editor, AES-256-GCM secrets store with
  `{{vault:KEY}}` templating
- **Jobs / Tasks / Alerts** — scheduled jobs, Windows scheduled tasks, alert log
- **Containers / Network / Tunnels / Connections** — podman/docker management,
  adapters + ports + flush DNS, cloudflared quick tunnels
- **Marketplace / Cleanup / Datastores / Logs / Settings** — catalog deploys,
  disk-cleanup suggestions, logs viewer, tab/section customization
- **Chat** — floating dock panel, markdown agent replies, per-agent history,
  file context attach

## Landing site & desktop app

- **Landing** — `landing/` is a standalone Solid + TanStack Router SPA (Vite
  build → `landing/dist/`), deployed to Cloudflare Pages at
  <https://my-computer.pages.dev>. `cd landing && bun install && bun run build`
  then `wrangler pages deploy dist --project-name=my-computer --branch=main`.
- **Desktop** — `bun run app:desktop` packages `app/desktop/Desktop.tsx` into a
  native Windows app (`my-computer.exe`, ~70 MB): WebView2 window on
  `localhost:7400`, system tray with open/start-at-login/quit, close-to-tray,
  and auto-spawn of the hub server when it isn't running.
- **Releases** — desktop zips are attached to GitHub releases
  (`gh release create vX.Y.Z path/to/my-computer.zip`); the landing download
  buttons point at `releases/latest/download/my-computer.zip`.

## How deploys work

1. Catalog manifest (`shared/catalog.ts`) defines image, port, env schema;
   source deploys are detected by `server/src/projects.ts` (stack, install /
   build / start commands, port guess, Dockerfile for the container fallback).
2. On deploy, `server/src/materialize.ts` writes `docker-compose.yml`, `.env`,
   `mise.toml` into `~/.my-computer/apps/<slug>/` (container kinds), or the
   run plan is stored on the app row (host-run kinds).
3. Container tasks spawn `mise run up` there; host-run apps spawn the start
   command via `server/src/runner.ts`. Every output line lands in the `logs`
   table and is pushed to SSE subscribers instantly.
4. A 20s reconciler (`refreshStatuses`) keeps `status` honest — container
   inspect when a daemon is up, runner liveness + TCP probe for host apps.

You can also drive everything from the CLI — each app dir is a normal mise
project:

```bash
cd ~/.my-computer/apps/vaultwarden
mise run up
mise run logs
```

## API

All under `/api`, no auth (localhost-only server). Highlights:

- `GET /api/apps`, `GET /api/apps/:slug`, `GET /api/catalog`,
  `POST /api/deploy` (kind: `catalog` | `local` | `git` | `image`)
- `GET /api/apps/:slug/logs` (history), `GET /api/apps/:slug/logs/stream` (SSE)
- `/api/hub/*` — machine endpoints: stats, processes, ports, network, fs
  (read/write/mkdir/delete/reveal), git (info/pull/commit/push), containers,
  services, tasks, autostart, env files, datastores, programs, secrets,
  aliases, tunnels, github, chat (SSE), `POST /hub/server/restart`

## Adding a catalog app

Add an entry to `shared/catalog.ts` — image, host port, container port, env
schema, optional extra compose YAML (volumes etc.). Community PRs welcome.

## Development

```bash
bun run check      # vp check — fmt + lint + type-aware typecheck
bun run test       # vp test — Vitest suite
bun run build      # vp check + package NSH web app
```

## License

MIT
