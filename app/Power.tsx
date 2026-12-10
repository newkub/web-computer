import { resource, signal } from "nsh";
import { Scroll, Text, View } from "nsh";
import { api } from "./api";
import { Btn, Card, PageHeader, ResourceStatus } from "./components";

type Action = "shutdown" | "restart" | "logoff" | "hibernate";

const MINUTES = [0, 5, 15, 30, 60, 120];

export function Power() {
  const power = resource(() => api.hubPower());
  const minutes = signal(30);
  const confirm = signal<Action | "">("");
  const busy = signal(false);
  const msg = signal("");

  const act = async (action: "awake-on" | "awake-off" | Action | "cancel-shutdown") => {
    busy.set(true);
    msg.set("");
    try {
      const r = await api.hubPowerAction(action, minutes());
      if (r.ok) {
        msg.set(
          action === "awake-on"
            ? "awake — system will not sleep"
            : action === "awake-off"
              ? "awake off"
              : action === "cancel-shutdown"
                ? "scheduled action cancelled"
                : `${action} scheduled`,
        );
      } else {
        msg.set(r.error ?? "failed");
      }
      power.refetch();
    } catch (e: any) {
      msg.set(e?.message ?? "failed");
    } finally {
      busy.set(false);
      confirm.set("");
    }
  };

  const destructive = (a: Action) => {
    if (confirm() === a) {
      void act(a);
    } else {
      confirm.set(a);
      msg.set(`press again to confirm ${a}`);
      setTimeout(() => {
        if (confirm() === a) {
          confirm.set("");
          msg.set("");
        }
      }, 5000);
    }
  };

  const awake = () => power() ?? { awake: false, awakeSince: null };

  return (
    <Scroll class="flex-1 bg-zinc-950">
      <View class="p-5 gap-4" style={{ paddingTop: 24 }}>
        <PageHeader title="Power" subtitle="Keep-awake, shutdown scheduler and server restart.">
          <Btn label="Refresh" small onPress={() => power.refetch()} />
        </PageHeader>

        <ResourceStatus res={power} />

        <Card>
          <View class="flex-row items-center gap-4">
            <View
              class={`w-12 h-12 rounded-xl items-center justify-center ${awake().awake ? "bg-emerald-500/15" : "bg-zinc-800"}`}
            >
              <Text class={`text-2xl ${awake().awake ? "text-emerald-400" : "text-zinc-500"}`}>
                ☾
              </Text>
            </View>
            <View class="flex-1">
              <Text class="text-sm font-semibold text-zinc-200">
                {awake().awake ? "Awake — system will not sleep" : "Sleep allowed"}
              </Text>
              <Text class="text-xs text-zinc-500 mt-0.5">
                {awake().awake && awake().awakeSince
                  ? `since ${new Date(awake().awakeSince!).toLocaleTimeString()}`
                  : "turn on to block sleep while the server runs"}
              </Text>
            </View>
            <Btn
              label={awake().awake ? "Turn off" : "Keep awake"}
              small
              kind={awake().awake ? "ghost" : "primary"}
              disabled={busy()}
              onPress={() => void act(awake().awake ? "awake-off" : "awake-on")}
            />
          </View>
        </Card>

        <Card>
          <View class="gap-3">
            <Text class="text-sm font-semibold text-zinc-200">Schedule power action</Text>
            <View class="flex-row gap-2 items-center">
              <Text class="text-xs text-zinc-500">in</Text>
              <View class="flex-row gap-1">
                <Each of={MINUTES}>
                  {(m) => (
                    <View
                      onPress={() => minutes.set(m())}
                      role="button"
                      class={`px-2.5 py-1 rounded-md ${minutes() === m() ? "bg-sky-600" : "bg-zinc-800 active:bg-zinc-700"}`}
                    >
                      <Text class="text-xs text-white">{m() === 0 ? "now" : `${m()}m`}</Text>
                    </View>
                  )}
                </Each>
              </View>
            </View>
            <View class="flex-row gap-2 flex-wrap">
              <Btn
                label={confirm() === "shutdown" ? "Sure?" : "Shut down"}
                small
                kind="danger"
                disabled={busy()}
                onPress={() => destructive("shutdown")}
              />
              <Btn
                label={confirm() === "restart" ? "Sure?" : "Restart"}
                small
                kind="danger"
                disabled={busy()}
                onPress={() => destructive("restart")}
              />
              <Btn
                label={confirm() === "hibernate" ? "Sure?" : "Hibernate"}
                small
                disabled={busy()}
                onPress={() => destructive("hibernate")}
              />
              <Btn
                label={confirm() === "logoff" ? "Sure?" : "Log off"}
                small
                disabled={busy()}
                onPress={() => destructive("logoff")}
              />
              <Btn label="Cancel scheduled" small onPress={() => void act("cancel-shutdown")} />
            </View>
            <If when={msg()}>
              <Text class="text-xs text-zinc-500">{msg()}</Text>
            </If>
          </View>
        </Card>

        <Card>
          <View class="flex-row items-center gap-3">
            <View class="flex-1">
              <Text class="text-sm font-semibold text-zinc-200">my-computer server</Text>
              <Text class="text-xs text-zinc-500 mt-0.5">
                Restart the hub backend — watch mode brings it back.
              </Text>
            </View>
            <Btn
              label="Restart server"
              small
              onPress={() => void api.hubRestartServer().then(() => msg.set("restarting…"))}
            />
          </View>
        </Card>
      </View>
    </Scroll>
  );
}
