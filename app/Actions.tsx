import { signal } from "nsh";
import { Scroll, Text, View } from "nsh";
import { api } from "./api";
import { Btn, Card, Empty, PageHeader, inputStyle } from "./components";
import { Input } from "nsh/base";
import {
  expanders,
  loadCommands,
  persistCommands,
  persistExpanders,
  savedCommands,
  type Expander,
  type SavedCommand,
} from "./commands";
import { Clipboard } from "nsh";

export function Actions() {
  const cmdName = signal("");
  const cmdText = signal("");
  const cmdCwd = signal("");
  const trig = signal("");
  const expText = signal("");
  const output = signal("");
  const msg = signal("");
  const expMsg = signal("");
  const busy = signal(false);

  void loadCommands();

  const addCommand = async () => {
    if (!cmdName().trim() || !cmdText().trim()) {
      msg.set("name and command required");
      return;
    }
    const c: SavedCommand = {
      id: `${Date.now()}`,
      name: cmdName().trim(),
      command: cmdText().trim(),
      cwd: cmdCwd().trim() || undefined,
      createdAt: Date.now(),
    };
    await persistCommands([c, ...savedCommands()]);
    cmdName.set("");
    cmdText.set("");
    cmdCwd.set("");
    msg.set("saved");
  };

  const removeCommand = async (id: string) => {
    await persistCommands(savedCommands().filter((c) => c.id !== id));
  };

  const runCommand = async (c: SavedCommand) => {
    busy.set(true);
    output.set("");
    try {
      const r = await api.hubExec(c.command, c.cwd);
      output.set(`$ ${c.command}\n\n${r.out}\n\nexit ${r.code ?? "?"}`);
    } catch (e: any) {
      output.set(`error: ${e?.message ?? "failed"}`);
    } finally {
      busy.set(false);
    }
  };

  const addExpander = async () => {
    const t = trig().trim();
    if (!t || !expText()) {
      expMsg.set("trigger and text required");
      return;
    }
    const e: Expander = { id: `${Date.now()}`, trigger: t, text: expText(), createdAt: Date.now() };
    await persistExpanders([e, ...expanders()]);
    trig.set("");
    expText.set("");
    expMsg.set("expander saved");
  };

  const removeExpander = async (id: string) => {
    await persistExpanders(expanders().filter((e) => e.id !== id));
  };

  return (
    <Scroll class="flex-1 bg-zinc-950">
      <View class="p-5 gap-4" style={{ paddingTop: 24 }}>
        <PageHeader
          title="Quick actions"
          subtitle="Saved shell commands and text expanders — also searchable in the mod+k palette."
        />

        <Card>
          <View class="gap-2">
            <Text class="text-sm font-semibold text-zinc-200">Add command</Text>
            <View class="flex-row gap-2">
              <Input
                value={cmdName()}
                onChange={({ value }) => cmdName.set(value)}
                placeholder="name (e.g. git pull)"
                style={[inputStyle, { width: 200 }]}
              />
              <Input
                value={cmdText()}
                onChange={({ value }) => cmdText.set(value)}
                placeholder="command"
                style={[inputStyle, { flex: 1 }]}
              />
            </View>
            <View class="flex-row gap-2 items-center">
              <Input
                value={cmdCwd()}
                onChange={({ value }) => cmdCwd.set(value)}
                placeholder="cwd (optional)"
                style={[inputStyle, { flex: 1 }]}
              />
              <Btn label="Save" small kind="primary" onPress={() => void addCommand()} />
            </View>
            <If when={msg()}>
              <Text class="text-xs text-zinc-500">{msg()}</Text>
            </If>
          </View>
        </Card>

        <If when={savedCommands().length === 0}>
          <Empty
            title="No saved commands"
            hint="Save a command above, then run it here or from the palette."
          />
        </If>
        <View class="gap-2">
          <Each of={savedCommands()}>
            {(c) => (
              <Card>
                <View class="flex-row items-center gap-3">
                  <View class="flex-1">
                    <Text class="text-sm font-medium text-zinc-200">{c().name}</Text>
                    <Text class="text-xs text-zinc-500 mt-0.5 font-mono">{c().command}</Text>
                    <If when={c().cwd}>
                      <Text class="text-xs text-zinc-600 mt-0.5">cwd: {c().cwd}</Text>
                    </If>
                  </View>
                  <Btn
                    label={busy() ? "…" : "Run"}
                    small
                    kind="primary"
                    disabled={busy()}
                    onPress={() => void runCommand(c())}
                  />
                  <Btn label="Del" small onPress={() => void removeCommand(c().id)} />
                </View>
              </Card>
            )}
          </Each>
        </View>

        <If when={output()}>
          <Card>
            <View class="flex-row items-start gap-3">
              <Text class="flex-1 text-xs font-mono text-zinc-300 whitespace-pre-wrap">
                {output()}
              </Text>
              <Btn
                label="Copy"
                small
                onPress={() =>
                  void Clipboard.writeText(output())
                    .then(() => msg.set("output copied"))
                    .catch(() => msg.set("copy failed"))
                }
              />
            </View>
          </Card>
        </If>

        <Card>
          <View class="gap-2">
            <Text class="text-sm font-semibold text-zinc-200">Text expanders</Text>
            <Text class="text-xs text-zinc-500">
              Store snippets under a trigger — copy them from here or the palette, then paste where
              needed.
            </Text>
            <View class="flex-row gap-2">
              <Input
                value={trig()}
                onChange={({ value }) => trig.set(value)}
                placeholder=":trigger"
                style={[inputStyle, { width: 160 }]}
              />
              <Input
                value={expText()}
                onChange={({ value }) => expText.set(value)}
                placeholder="text…"
                multiline
                style={[inputStyle, { flex: 1, minHeight: 48 }]}
              />
            </View>
            <View class="flex-row justify-end">
              <Btn label="Add expander" small kind="primary" onPress={() => void addExpander()} />
            </View>
            <If when={expMsg()}>
              <Text class="text-xs text-zinc-500">{expMsg()}</Text>
            </If>
          </View>
        </Card>

        <If when={expanders().length === 0}>
          <Empty title="No expanders" hint="e.g. trigger :addr → your address." />
        </If>
        <View class="gap-2">
          <Each of={expanders()}>
            {(e) => (
              <Card>
                <View class="flex-row items-start gap-3">
                  <View class="flex-1">
                    <Text class="text-sm font-medium text-sky-300 font-mono">{e().trigger}</Text>
                    <Text class="text-xs text-zinc-400 mt-1">{e().text}</Text>
                  </View>
                  <View class="gap-1.5">
                    <Btn
                      label="Copy"
                      small
                      onPress={() =>
                        void Clipboard.writeText(e().text)
                          .then(() => expMsg.set("copied"))
                          .catch(() => expMsg.set("copy failed"))
                      }
                    />
                    <Btn label="Del" small onPress={() => void removeExpander(e().id)} />
                  </View>
                </View>
              </Card>
            )}
          </Each>
        </View>
      </View>
    </Scroll>
  );
}
