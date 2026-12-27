import { Platform } from "react-native";
import { read, subscribe } from "./store";
type Terminal = {
  element?: { isConnected: boolean; closest(selector: string): unknown };
  options: {
    lineHeight: number;
    fontFamily: string;
    fontWeight: string | number;
  };
};
declare const window: {
  __paseoTerminal?: Terminal;
  dispatchEvent(e: unknown): void;
  Event: new (name: string) => unknown;
};
declare const document: {
  createElement(name: string): { textContent: string; remove(): void };
  head: { appendChild(el: unknown): void };
};
const surface = '[data-testid="terminal-surface"]';
function corners(r: number) {
  const rule = (selector: string, size: number) =>
    selector +
    "{border-radius:" +
    Math.round(size * r) +
    "px!important;corner-shape:squircle!important}";
  return [
    rule(
      '[role="dialog"],[role="menu"],[data-testid="combobox-desktop-container"],[data-cp-part="dialog"]',
      20,
    ),
    rule(
      '[role="menuitem"],[role="option"],[data-testid^="workspace-deck-entry-"]',
      12,
    ),
    rule(
      '[data-testid="message-input-root"] div:has(textarea):has(> :last-child button):not(:has(> :last-child textarea)),[data-cp-part="composer"],[data-testid="composer-card"],[data-testid="composer-input-container"]',
      24,
    ),
    rule(
      '[data-testid="project-icon-only"] > div > :first-child > :first-child',
      8,
    ),
    rule(
      '[data-testid="composer-pending-file-attachment"],[data-testid="attachment-summary"],[data-cp-squircle="card"]',
      16,
    ),
  ].join("\n");
}
// Leave geometry intact. Keep terminal cells, focus indicators and stateful controls visible.
const borderless = `
:root body :is(div,section,header,footer,aside,nav,main,button,input,textarea,select):not(:focus-visible,[aria-invalid="true"],[role="switch"],[role="checkbox"],[role="radio"],[role="progressbar"],[role="slider"],[role="separator"],[data-testid="terminal-surface"] *,[contenteditable="true"] *,[role="progressbar"] *,[role="switch"] *,[aria-invalid="true"] *) {
  border-color: transparent !important;
}
:root body :is([data-testid="sidebar-nav-separator"],[data-testid="workspace-tabs-row"]) {border-color:transparent!important}
`;
// Paseo 0.22.4 renders the text surface immediately before the composer toolbar.
// Keep the neutral track distinct from the composer. The second SVG circle
// belongs to Paseo and carries progress and warning colors.
function contrastCss(light: string | null, dark: string | null) {
  const auto =
    "color-mix(in srgb, var(--colors-surface1) 91%, var(--colors-foreground))";
  return `
[data-testid="message-input-root"] { --tweaks-fill: ${dark ?? auto}; }
:root:is(.light,.pluginLight) [data-testid="message-input-root"] { --tweaks-fill: ${light ?? auto}; }
[data-testid="message-input-root"] div:has(> :nth-last-child(2) textarea):has(> :last-child :is(button,[role="button"])):not([data-testid="composer-fullscreen"] *),
[data-testid="message-input-root"] [data-cp-part="composer"] {
  background-color: var(--tweaks-fill) !important;
}
[data-testid="message-input-root"] [data-testid="context-window-meter"] svg circle:first-of-type:not([stroke-dasharray]) {
  stroke: color-mix(in srgb, var(--tweaks-fill) 76%, var(--colors-foreground)) !important;
}
`;
}
// The 0.22.4 local settings header omits manifest icons. Only replace its
// text placeholder on our own page. Registry images are left untouched.
const brandCss = `
body:has([data-testid="tweaks-settings"]) div:first-child:has(+ div > div > [data-testid="plugin-page-name"]):not(:has(img)) {
  background: transparent url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgMTI4IDEyOCI+CiAgPHRpdGxlPlR3ZWFrczwvdGl0bGU+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImdyYXBoaXRlIiB4MT0iMCIgeTE9IjAiIHgyPSIwLjc1IiB5Mj0iMSI+CiAgICAgIDxzdG9wIHN0b3AtY29sb3I9IiMzMDM4M0QiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMTMxODFEIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8cGF0aCBmaWxsPSJ1cmwoI2dyYXBoaXRlKSIgc3Ryb2tlPSIjNzM4MThBIiBzdHJva2Utb3BhY2l0eT0iLjM2IiBzdHJva2Utd2lkdGg9IjEuNSIKICAgIGQ9Ik02NCAxQzkyIDEgMTA2IDEgMTE2LjUgMTEuNVMxMjcgMzYgMTI3IDY0IDEyNyAxMDYgMTE2LjUgMTE2LjUgOTIgMTI3IDY0IDEyNyAyMiAxMjcgMTEuNSAxMTYuNSAxIDkyIDEgNjQgMSAyMiAxMS41IDExLjUgMzYgMSA2NCAxWiIvPgogIDxwYXRoIGZpbGw9IiNGNkY4RjciIGQ9Ik0zNCAyOUg5NGE4IDggMCAwIDEgMCAxNkg3NnEtNCAwLTQgNFY2NUg1NlY0OXEwLTQtNC00SDM0YTggOCAwIDAgMSAwLTE2Wk01NiA5MUg3MlY5NmE4IDggMCAwIDEtMTYgMFoiLz4KICA8cmVjdCB4PSIzOSIgeT0iNzAiIHdpZHRoPSI1MCIgaGVpZ2h0PSIxNiIgcng9IjgiIGZpbGw9IiM2RkU0QkQiLz4KPC9zdmc+Cg==") center / contain no-repeat !important;
}
body:has([data-testid="tweaks-settings"]) div:first-child:has(+ div > div > [data-testid="plugin-page-name"]):not(:has(img)) > * { opacity:0!important; }
`;
export function installWeb() {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
  const style = document.createElement("style");
  document.head.appendChild(style);
  // Paseo 0.22.4 exposes the most recently mounted xterm. Never read its buffer.
  const originals = new Map<Terminal, Terminal["options"]>();
  let lastLayout = "";
  function apply(dispose = false) {
    const p = read(),
      enabled = !dispose && p.terminal;
    const layout = enabled
      ? [p.padding, p.line, p.weight, p.maple].join("/")
      : "off";
    let resize = layout !== lastLayout;
    lastLayout = layout;
    const css =
      (dispose ? "" : brandCss) +
      (!dispose && p.contrast ? contrastCss(p.lightFill, p.darkFill) : "") +
      (!dispose && !p.borders ? borderless : "") +
      (!dispose && p.corners
        ? corners({ compact: 0.75, normal: 1, soft: 1.25 }[p.radius])
        : "") +
      (enabled
        ? surface +
          " .xterm{padding:" +
          p.padding +
          "px!important;box-sizing:border-box}"
        : "");
    if (style.textContent !== css) style.textContent = css;
    const term = window.__paseoTerminal;
    if (
      enabled &&
      term?.element?.isConnected &&
      term.element.closest(surface) &&
      !originals.has(term) &&
      typeof term.options?.lineHeight === "number"
    ) {
      const { lineHeight, fontWeight, fontFamily } = term.options;
      originals.set(term, { lineHeight, fontWeight, fontFamily });
      resize = true;
    }
    for (const [t, original] of originals) {
      if (!t.element?.isConnected) {
        originals.delete(t);
        continue;
      }
      const target = enabled ? p.line / 100 : original.lineHeight;
      const family = enabled && p.maple;
      const weight = enabled && p.weight !== "auto";
      const prefix = '"JetBrains Maple Mono", ';

      try {
        if (typeof t.options.fontFamily === "string") {
          if (!t.options.fontFamily.startsWith(prefix))
            original.fontFamily = t.options.fontFamily;
          const next = family
            ? prefix + original.fontFamily
            : original.fontFamily;
          if (next !== t.options.fontFamily) {
            t.options.fontFamily = next;
            resize = true;
          }
        }
        const nextWeight = weight ? Number(p.weight) : original.fontWeight;
        if (nextWeight !== t.options.fontWeight) {
          t.options.fontWeight = nextWeight;
          resize = true;
        }
        if (t.options.lineHeight !== target) {
          t.options.lineHeight = target;
          resize = true;
        }
      } catch {
        originals.delete(t);
      }
    }
    if (!enabled) originals.clear();
    // The host's resize handler fits the grid and updates the PTY.
    if (resize) window.dispatchEvent(new window.Event("resize"));
  }
  apply();
  const unsubscribe = subscribe(() => apply());
  const timer = setInterval(() => {
    if (!read().terminal) return;
    const t = window.__paseoTerminal;
    if (
      (t &&
        (!originals.has(t) ||
          (read().maple &&
            !t.options.fontFamily?.startsWith('"JetBrains Maple Mono", ')))) ||
      Array.from(originals.keys()).some((x) => !x.element?.isConnected)
    )
      apply();
  }, 350);
  return () => {
    unsubscribe();
    clearInterval(timer);
    style.remove();
    apply(true);
  };
}
