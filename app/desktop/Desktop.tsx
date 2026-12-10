import { effect, mount, signal, Storage } from "nsh";
import { Text, View, WebView } from "nsh";
import {
  Application,
  Tray,
  Window,
  isAvailable,
  type MenuItem,
} from "nsh/desktop";
import proc from "process";

const APP_URL = "http://localhost:7400";
const SERVER_ENTRY = "D:\\my-computer\\server\\src\\index.ts";
const LOGIN_KEY = "desktop-launch-at-login-set";

export function Desktop() {
  // tray-first app: the window only exists when the user asks for it
  const winOpen = signal(false);
  const booted = signal(false);
  const serverUp = signal(false);
  const launchAtLogin = signal(false);

  const show = () => winOpen.set(true);

  const ping = async () => {
    try {
      const r = await fetch(APP_URL, { method: "GET" });
      serverUp.set(r.ok);
      return r.ok;
    } catch {
      serverUp.set(false);
      return false;
    }
  };

  const startServer = () => {
    try {
      proc.spawn("bun", [SERVER_ENTRY]);
    } catch {
      /* server may already be running */
    }
  };

  const boot = async () => {
    if (booted()) return;
    booted.set(true);

    if (isAvailable) {
      // the app lives in the tray; closing the window never quits it
      Application.setQuitMode("explicit");
      // first run: enable launch-at-login once, then leave it to the user
      if (!(await Storage.getItem(LOGIN_KEY))) {
        try {
          await Application.setLaunchAtLogin(true);
          await Storage.setItem(LOGIN_KEY, "1");
        } catch {
          /* not supported on this host */
        }
      }
      launchAtLogin.set(await Application.launchAtLogin().catch(() => false));
    }

    if (!(await ping())) {
      startServer();
      // give bun a moment, then re-check a few times
      for (let i = 0; i < 10; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        if (await ping()) break;
      }
    }
  };

  effect(() => {
    void boot();
    // a second launch while tray-only brings the window back
    Application.on("reopen", show);
  });

  effect(() => {
    if (!isAvailable) return;
    const menu: MenuItem[] = [
      { label: "Open my-computer", onSelect: show },
      {
        label: "Start at login",
        checked: launchAtLogin(),
        onSelect: () => {
          const next = !launchAtLogin();
          void Application.setLaunchAtLogin(next)
            .then(() => launchAtLogin.set(next))
            .catch(() => {});
        },
      },
      { type: "separator" },
      { label: "Quit", onSelect: () => Application.quit() },
    ];
    Tray.set({
      tooltip: "my-computer",
      menu,
      onClick: show,
    });
  });

  return (
    <Window
      id="main"
      open={winOpen()}
      title="my-computer"
      defaultSize={{ width: 1440, height: 900 }}
      restoreBounds
      closeOnPress={false}
      onClosePress={() => winOpen.set(false)}
      onOpenChange={(e) => {
        if (!e.open) winOpen.set(false);
      }}
    >
      <View class="flex-1 bg-zinc-950">
        <WebView src={APP_URL} class="flex-1" style={{ flex: 1 }} />
        <If when={!serverUp() && booted()}>
          <View class="absolute inset-0 items-center justify-center bg-zinc-950">
            <Text class="text-zinc-400">starting server…</Text>
          </View>
        </If>
      </View>
    </Window>
  );
}

mount(Desktop);
