// Saved shell commands + text-expander snippets, persisted via Storage.
// Shared by the Actions tab and the command palette (mod+k).
import { signal, Storage } from "nsh";

export type SavedCommand = {
  id: string;
  name: string;
  command: string;
  cwd?: string;
  createdAt: number;
};

export type Expander = {
  id: string;
  trigger: string;
  text: string;
  createdAt: number;
};

const CMD_KEY = "mc.savedCommands";
const EXP_KEY = "mc.expanders";

export const savedCommands = signal<SavedCommand[]>([]);
export const expanders = signal<Expander[]>([]);

export async function loadCommands() {
  try {
    const raw = await Storage.getItem(CMD_KEY);
    savedCommands.set(raw ? JSON.parse(raw) : []);
  } catch {
    savedCommands.set([]);
  }
  try {
    const raw = await Storage.getItem(EXP_KEY);
    expanders.set(raw ? JSON.parse(raw) : []);
  } catch {
    expanders.set([]);
  }
}

export async function persistCommands(list: SavedCommand[]) {
  savedCommands.set(list);
  await Storage.setItem(CMD_KEY, JSON.stringify(list)).catch(() => {});
}

export async function persistExpanders(list: Expander[]) {
  expanders.set(list);
  await Storage.setItem(EXP_KEY, JSON.stringify(list)).catch(() => {});
}
