import { effect, resource, signal } from "nsh";
import { Scroll, Text, View } from "nsh";
import { api } from "./api";
import { Btn, Card, PageHeader, ResourceStatus, inputStyle } from "./components";
import { Input } from "nsh/base";

const HOSTS_PATH = "C:\\Windows\\System32\\drivers\\etc\\hosts";

export function Hosts() {
  const file = resource(() => api.hubFsRead(HOSTS_PATH));
  const draft = signal("");
  const dirty = signal(false);
  const busy = signal(false);
  const msg = signal("");

  // seed the editor once the file loads
  let seeded = false;
  const content = () => file() ?? { path: HOSTS_PATH, size: 0, kind: "text" as const };
  const loadError = () => {
    const f = file();
    return f && "error" in f ? String(f.error) : "";
  };
  effect(() => {
    const c = content().content;
    if (!seeded && c !== undefined) {
      seeded = true;
      draft.set(c ?? "");
    }
  });

  const save = async () => {
    busy.set(true);
    msg.set("");
    try {
      const r = await api.hubFsWrite(HOSTS_PATH, draft());
      if (r.ok) {
        dirty.set(false);
        msg.set("saved — flush DNS if needed");
        file.refetch();
      } else {
        msg.set(r.error ?? "write failed (hosts needs admin rights)");
      }
    } catch (e: any) {
      msg.set(e?.message ?? "write failed");
    } finally {
      busy.set(false);
    }
  };

  const flush = async () => {
    try {
      await api.hubFlushDns();
      msg.set("DNS cache flushed");
    } catch {
      msg.set("flush failed");
    }
  };

  const reveal = async () => {
    try {
      await api.hubFsReveal(HOSTS_PATH);
    } catch {
      /* ignore */
    }
  };

  return (
    <Scroll class="flex-1 bg-zinc-950">
      <View class="p-5 gap-4" style={{ paddingTop: 24 }}>
        <PageHeader title="Hosts file" subtitle={HOSTS_PATH}>
          <Btn label="Refresh" small onPress={() => file.refetch()} />
          <Btn label="Reveal" small onPress={() => void reveal()} />
          <Btn label="Flush DNS" small onPress={() => void flush()} />
          <Btn
            label={busy() ? "…" : "Save"}
            small
            kind="primary"
            disabled={busy() || !dirty()}
            onPress={() => void save()}
          />
        </PageHeader>

        <ResourceStatus res={file} />

        <If when={loadError()}>
          <Card>
            <Text class="text-xs text-red-400">{loadError()}</Text>
          </Card>
        </If>

        <If when={msg()}>
          <Card>
            <Text class="text-xs text-zinc-400">{msg()}</Text>
          </Card>
        </If>

        <Card>
          <Input
            value={draft()}
            onChange={({ value }) => {
              draft.set(value);
              dirty.set(true);
            }}
            multiline
            placeholder="loading…"
            style={[
              inputStyle,
              { minHeight: 420, textAlignVertical: "top", fontFamily: "monospace" },
            ]}
          />
        </Card>

        <Text class="text-xs text-zinc-600">
          Lines starting with # are comments. Writing to hosts requires the server to run elevated —
          if save fails, edit it in Notepad as administrator instead.
        </Text>
      </View>
    </Scroll>
  );
}
