import { signal } from "nsh";
import { Scroll, Text, View } from "nsh";
import { Clipboard } from "nsh";
import { Btn, Card, PageHeader, inputStyle } from "./components";
import { Input } from "nsh/base";
import { TRANSFORMS, applyTransform, type Transform } from "./transforms";

const HASHES = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

async function digest(algo: string, text: string): Promise<string> {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function TextTools() {
  const input = signal("");
  const output = signal("");
  const err = signal("");
  const hashOut = signal("");
  const uuidOut = signal("");
  const tsInput = signal("");
  const tsOut = signal("");
  const msg = signal("");

  const run = async (id: Transform) => {
    err.set("");
    try {
      output.set(applyTransform(id, input()));
    } catch (e: any) {
      err.set(e?.message ?? "transform failed");
      output.set("");
    }
  };

  const doHash = async (algo: string) => {
    try {
      hashOut.set(await digest(algo, input()));
    } catch {
      hashOut.set("hash failed");
    }
  };

  const doUuid = () => {
    uuidOut.set(crypto.randomUUID());
  };

  const doTimestamp = () => {
    const t = tsInput().trim();
    if (!t) return;
    const n = Number(t);
    if (!Number.isNaN(n) && /^\d+$/.test(t)) {
      // unix seconds or ms -> date
      const ms = t.length > 12 ? n : n * 1000;
      tsOut.set(new Date(ms).toLocaleString());
    } else {
      const d = new Date(t);
      tsOut.set(
        Number.isNaN(d.getTime()) ? "invalid date" : String(Math.floor(d.getTime() / 1000)),
      );
    }
  };

  const copy = async (text: string) => {
    try {
      await Clipboard.writeText(text);
      msg.set("copied");
    } catch {
      msg.set("copy failed");
    }
  };

  return (
    <Scroll class="flex-1 bg-zinc-950">
      <View class="p-5 gap-4" style={{ paddingTop: 24 }}>
        <PageHeader
          title="Text tools"
          subtitle="Case, encode, hash and ID utilities — all client-side."
        />

        <Card>
          <View class="gap-2">
            <Text class="text-xs font-semibold text-zinc-500">INPUT</Text>
            <Input
              value={input()}
              onChange={({ value }) => input.set(value)}
              multiline
              placeholder="paste or type text…"
              style={[inputStyle, { minHeight: 90, textAlignVertical: "top" }]}
            />
            <View class="flex-row gap-2 flex-wrap">
              <Each of={TRANSFORMS}>
                {(t) => <Btn label={t().label} small onPress={() => void run(t().id)} />}
              </Each>
            </View>
            <If when={err()}>
              <Text class="text-xs text-red-400">{err()}</Text>
            </If>
            <If when={output()}>
              <View class="gap-1">
                <Text class="text-xs font-semibold text-zinc-500">OUTPUT</Text>
                <View class="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                  <Text class="text-xs font-mono text-zinc-200 whitespace-pre-wrap break-all">
                    {output()}
                  </Text>
                </View>
                <View class="flex-row justify-end">
                  <Btn
                    label="Copy output"
                    small
                    kind="primary"
                    onPress={() => void copy(output())}
                  />
                </View>
              </View>
            </If>
          </View>
        </Card>

        <View class="flex-row gap-4">
          <Card class="flex-1">
            <View class="gap-2">
              <Text class="text-sm font-semibold text-zinc-200">Hash</Text>
              <View class="flex-row gap-2 flex-wrap">
                <Each of={HASHES}>
                  {(h) => <Btn label={h()} small onPress={() => void doHash(h())} />}
                </Each>
              </View>
              <If when={hashOut()}>
                <Text class="text-xs font-mono text-zinc-300 break-all">{hashOut()}</Text>
                <Btn label="Copy hash" small onPress={() => void copy(hashOut())} />
              </If>
            </View>
          </Card>

          <Card class="flex-1">
            <View class="gap-2">
              <Text class="text-sm font-semibold text-zinc-200">UUID</Text>
              <Btn label="Generate v4" small kind="primary" onPress={doUuid} />
              <If when={uuidOut()}>
                <Text class="text-xs font-mono text-zinc-300 break-all">{uuidOut()}</Text>
                <Btn label="Copy" small onPress={() => void copy(uuidOut())} />
              </If>
            </View>
          </Card>
        </View>

        <Card>
          <View class="gap-2">
            <Text class="text-sm font-semibold text-zinc-200">Timestamp converter</Text>
            <View class="flex-row gap-2 items-center">
              <Input
                value={tsInput()}
                onChange={({ value }) => tsInput.set(value)}
                placeholder="unix time or date string"
                style={[inputStyle, { flex: 1 }]}
              />
              <Btn label="Convert" small kind="primary" onPress={doTimestamp} />
            </View>
            <If when={tsOut()}>
              <Text class="text-xs font-mono text-zinc-300">{tsOut()}</Text>
            </If>
          </View>
        </Card>

        <If when={msg()}>
          <Text class="text-xs text-zinc-500">{msg()}</Text>
        </If>
      </View>
    </Scroll>
  );
}
