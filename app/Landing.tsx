import { Scroll, Text, View } from "nsh";
import { Btn, Card } from "./components";
import { go } from "./nav";

const FEATURES: { icon: string; title: string; desc: string }[] = [
  {
    icon: "◈",
    title: "Monitor",
    desc: "CPU, memory, disk and GPU at a glance — gauges that update live.",
  },
  {
    icon: "◉",
    title: "Processes",
    desc: "Every running process with kill controls and detail overlays.",
  },
  { icon: "⇄", title: "Network", desc: "Adapters, IPs, gateways, DNS and open ports in one view." },
  { icon: "▣", title: "Containers", desc: "Podman/Docker containers — start, stop and inspect." },
  {
    icon: "▤",
    title: "Files",
    desc: "Browse, edit and manage the filesystem without leaving the browser.",
  },
  {
    icon: "⛁",
    title: "Data stores",
    desc: "Databases and data directories discovered on the machine.",
  },
  { icon: "≡", title: "Env & hosts", desc: ".env files and the hosts file, editable in place." },
  { icon: "›_", title: "Terminal", desc: "A real shell in the browser with command history." },
  {
    icon: "⚡",
    title: "Quick actions",
    desc: "Saved commands and text expanders, also in the mod+k palette.",
  },
  {
    icon: "Aa",
    title: "Text tools",
    desc: "Case conversion, encoders, hashing, UUIDs — pure and instant.",
  },
  {
    icon: "☾",
    title: "Power",
    desc: "Keep-awake, shutdown scheduler and one-click server restart.",
  },
  {
    icon: "⧉",
    title: "Clipboard+",
    desc: "History search and paste transforms — JSON, base64, URL encode.",
  },
  {
    icon: "▦",
    title: "Marketplace",
    desc: "One-click deploy of container apps with logs and env management.",
  },
  {
    icon: "⚿",
    title: "Secrets vault",
    desc: "Encrypted local secrets, never leaving the machine.",
  },
];

const STACK = ["Bun", "Elysia", "drizzle + libsql", "nsh (TSX)", "WebView2"];

export function Landing() {
  return (
    <Scroll class="flex-1 bg-zinc-950">
      <View class="flex-1" style={{ minHeight: "100%" }}>
        {/* nav */}
        <View class="flex-row items-center justify-between px-6 py-4 max-w-5xl w-full self-center">
          <View class="flex-row items-center gap-2">
            <View class="w-8 h-8 rounded-lg bg-sky-600 items-center justify-center">
              <Text class="text-sm font-bold text-white">m</Text>
            </View>
            <Text class="text-base font-bold text-zinc-100">my-computer</Text>
          </View>
          <Btn label="Open dashboard →" kind="primary" onPress={() => go({ name: "dashboard" })} />
        </View>

        {/* hero */}
        <View class="items-center px-6 pt-16 pb-12 gap-5 max-w-3xl w-full self-center">
          <View class="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30">
            <Text class="text-xs text-sky-300">local-first · runs on your machine</Text>
          </View>
          <Text class="text-4xl font-bold text-zinc-50 text-center">
            Your machine,{"\n"}in the browser.
          </Text>
          <Text class="text-base text-zinc-400 text-center max-w-xl">
            One hub for everything on this computer — monitor, files, processes, containers, power
            tools and quick actions. No install, no account, no cloud.
          </Text>
          <View class="flex-row gap-3 mt-2">
            <Btn label="Open dashboard" kind="primary" onPress={() => go({ name: "dashboard" })} />
            <Btn label="Explore features" onPress={() => go({ name: "marketplace" })} />
          </View>
        </View>

        {/* feature grid */}
        <View class="px-6 pb-8 max-w-5xl w-full self-center gap-4">
          <Text class="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
            Everything in one place
          </Text>
          <View class="flex-row flex-wrap gap-3">
            <Each of={FEATURES}>
              {(f) => (
                <Card>
                  <View class="w-64 gap-1.5">
                    <View class="flex-row items-center gap-2">
                      <View class="w-7 h-7 rounded-md bg-zinc-800 items-center justify-center">
                        <Text class="text-xs text-sky-300">{f().icon}</Text>
                      </View>
                      <Text class="text-sm font-semibold text-zinc-100">{f().title}</Text>
                    </View>
                    <Text class="text-xs text-zinc-500">{f().desc}</Text>
                  </View>
                </Card>
              )}
            </Each>
          </View>
        </View>

        {/* power strip */}
        <View class="px-6 pb-8 max-w-5xl w-full self-center">
          <Card>
            <View class="flex-row items-center gap-6 flex-wrap">
              <View class="flex-1 min-w-52 gap-1">
                <Text class="text-sm font-semibold text-zinc-100">PowerToys-style tools</Text>
                <Text class="text-xs text-zinc-500">
                  Quick actions, text tools, hosts editor, power scheduler — the utilities you reach
                  for daily, one click away.
                </Text>
              </View>
              <View class="flex-row gap-2 flex-wrap">
                <Btn label="Quick actions" small onPress={() => go({ name: "actions" })} />
                <Btn label="Text tools" small onPress={() => go({ name: "texttools" })} />
                <Btn label="Power" small onPress={() => go({ name: "power" })} />
                <Btn label="Hosts" small onPress={() => go({ name: "hosts" })} />
              </View>
            </View>
          </Card>
        </View>

        {/* footer */}
        <View class="items-center px-6 py-10 gap-3">
          <View class="flex-row gap-4">
            <Each of={STACK}>
              {(s) => (
                <View class="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800">
                  <Text class="text-xs text-zinc-400">{s()}</Text>
                </View>
              )}
            </Each>
          </View>
          <Text class="text-xs text-zinc-600">
            my-computer · served locally · also available as a desktop app with system tray
          </Text>
          <Btn label="Launch dashboard" kind="primary" onPress={() => go({ name: "dashboard" })} />
        </View>
      </View>
    </Scroll>
  );
}
