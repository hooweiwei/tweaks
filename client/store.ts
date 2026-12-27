import { useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { z } from "zod";
declare const window: {
  localStorage: {
    getItem(k: string): string | null;
    setItem(k: string, v: string): void;
  };
};
const fill = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/)
  .nullable()
  .catch(null)
  .default(null);
const schema = z.object({
  corners: z.boolean().default(true),
  radius: z.enum(["compact", "normal", "soft"]).default("normal"),
  terminal: z.boolean().default(true),
  padding: z.number().int().min(0).max(32).default(14),
  line: z.number().int().min(100).max(160).multipleOf(5).default(125),
  lightFill: fill,
  darkFill: fill,
  contrast: z.boolean().default(true),
  imageNames: z.boolean().default(true),
  borders: z.boolean().default(false),
  maple: z.boolean().default(false),
  weight: z.enum(["auto", "400", "500", "600", "700"]).default("auto"),
});
export type Prefs = z.output<typeof schema>;
const key = "paseo-plus:preferences:v1";
export const defaults = schema.parse({});
function load() {
  try {
    if (Platform.OS === "web")
      return schema.parse(JSON.parse(window.localStorage.getItem(key) ?? "{}"));
  } catch {}
  return defaults;
}
let prefs = load();
const listeners = new Set<() => void>();
export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
export const read = () => prefs;
export const usePrefs = () => useSyncExternalStore(subscribe, read, read);
export function update(patch: Partial<Prefs>) {
  prefs = schema.parse({ ...prefs, ...patch });
  try {
    if (Platform.OS === "web")
      window.localStorage.setItem(key, JSON.stringify(prefs));
  } catch {}
  listeners.forEach((fn) => fn());
}
