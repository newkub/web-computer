export const DOWNLOAD_URL =
  "https://github.com/newkub/web-computer/releases/latest/download/my-computer.zip";
export const REPO_URL = "https://github.com/newkub/web-computer";
export const RELEASES_URL = "https://github.com/newkub/web-computer/releases";

export const FEATURES = [
  { icon: "◔", title: "Monitor", desc: "CPU, memory, disk and network — live, refreshed in place." },
  { icon: "≣", title: "Processes & Services", desc: "See what's running, kill what isn't, manage Windows services." },
  { icon: "⌘", title: "Terminal & Jobs", desc: "Run shell commands and scheduled jobs with captured output." },
  { icon: "▤", title: "Files", desc: "Browse, read, write and reveal files — plus a clipboard manager." },
  { icon: "⌘K", title: "Quick actions", desc: "Saved commands and text expanders, reachable from a ⌘K palette." },
  { icon: "☾", title: "Power", desc: "Keep-awake toggle and scheduled shutdown, restart, hibernate or logoff." },
  { icon: "Aa", title: "Text tools", desc: "Case convert, encode/decode, hashing, UUIDs — pure client-side utilities." },
  { icon: "≡", title: "Hosts editor", desc: "Edit your hosts file with save, DNS flush and reveal-in-notepad." },
  { icon: "▦", title: "Containers", desc: "Podman/Docker containers, images and logs in one place." },
  { icon: "⇄", title: "Network & Ports", desc: "Interfaces, routes, open ports, connections and tunnels." },
  { icon: "⬇", title: "Programs & Autostart", desc: "Installed apps and what launches with Windows — with disable toggles." },
  { icon: "🔐", title: "Vault & Env", desc: "Local secrets store and environment variables, kept on your machine." },
  { icon: "✦", title: "Marketplace", desc: "Discover and deploy small apps straight from the dashboard." },
  { icon: "✧", title: "Chat with agents", desc: "Talk to local agent CLIs with persistent per-agent history." },
];

export const POWER_CHIPS = [
  "⌘K command palette",
  "Clipboard history + paste transforms",
  "Text expanders",
  "Keep awake / power scheduler",
  "Hosts file editor",
  "Autostart manager",
];

export const POWER_STACK = [
  "Run-like launcher",
  "Clipboard+",
  "Awake",
  "Text extractor",
  "Env manager",
];

export const STACK = ["Bun", "Elysia", "SQLite · drizzle", "nsh · TSX", "WebView2"];

export const STEPS = [
  { n: "1", title: "Download", desc: "Grab the Windows build — a single zip, no installer required." },
  { n: "2", title: "Run", desc: "Unzip and launch my-computer.exe. It starts the hub server automatically." },
  { n: "3", title: "Use", desc: "The dashboard opens in a native window — or keep it in the tray and reopen anytime." },
];
