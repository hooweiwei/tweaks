import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as zod from "zod";
import * as react from "react";

const storage = new Map();
const win = {
  localStorage: {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
  },
  Event: class {},
  dispatchEvent() {
    win.resizes++;
  },
  resizes: 0,
};
const style = {
  remove() {
    this.removed = true;
  },
};
const doc = { head: { appendChild() {} }, createElement: () => style };
const modules = { react, zod, "react-native": { Platform: { OS: "web" } } };
function load(name) {
  const code = ts.transpileModule(
    readFileSync("client/" + name + ".ts", "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
      },
    },
  ).outputText;
  const result = {};
  new Function("exports", "require", "window", "document", code)(
    result,
    (k) => modules[k],
    win,
    doc,
  );
  return result;
}
const store = (modules["./store"] = load("store"));
test("本地保存终端和描边设置", () => {
  store.update({ padding: 21, borders: true, weight: "600", maple: true });
  assert.deepEqual(load("store").read(), store.read());
  store.update(store.defaults);
});
test("描边与圆角开关独立，卸载清理样式", () => {
  const stop = load("web").installWeb();
  try {
    assert.match(style.textContent, /border-color: transparent/);
    store.update({ borders: true });
    assert.doesNotMatch(style.textContent, /border-color/);
    assert.match(style.textContent, /squircle/);
    store.update({ corners: false, borders: false });
    assert.doesNotMatch(style.textContent, /squircle/);
    assert.match(style.textContent, /border-color: transparent/);
  } finally {
    stop();
    store.update(store.defaults);
  }
});
test("关闭终端排版时还原原字体和字重", () => {
  const options = {
    fontWeight: "normal",
    fontWeightBold: "bold",
    lineHeight: 1,
    fontFamily: "Menlo",
  };
  const original = { ...options };
  win.__paseoTerminal = {
    element: { isConnected: true, closest: () => true },
    options,
  };
  const stop = load("web").installWeb();
  try {
    store.update({ maple: true, weight: "600" });
    assert.equal(options.fontWeight, 600);
    assert.equal(options.fontWeightBold, "bold");
    assert.equal(options.fontFamily, '"JetBrains Maple Mono", Menlo');
    store.update({ terminal: false });
    assert.deepEqual(options, original);
  } finally {
    stop();
    store.update(store.defaults);
  }
});
test("模拟 xterm 实例切换、终端尺寸刷新与卸载恢复", async () => {
  const terminal = () => ({
    element: { isConnected: true, closest: () => true },
    options: { lineHeight: 1 },
  });
  const a = (win.__paseoTerminal = terminal());
  const cleanup = load("web").installWeb();
  try {
    assert.equal(a.options.lineHeight, 1.25);
    assert.match(style.textContent, /padding:14px/);
    const b = (win.__paseoTerminal = terminal());
    await new Promise((resolve) => setTimeout(resolve, 430));
    assert.equal(b.options.lineHeight, 1.25);
    store.update({ padding: 0, line: 140 });
    assert.equal(a.options.lineHeight, 1.4);
    assert.match(style.textContent, /padding:0px/);
    assert.ok(win.resizes >= 3);
    store.update({ terminal: false });
    assert.equal(b.options.lineHeight, 1);
    store.update(store.defaults);
  } finally {
    cleanup();
  }
  assert.equal(a.options.lineHeight, 1);
  assert.equal(style.removed, true);
});
test("输入框随主题混色，关闭增强不影响描边设置", () => {
  const stop = load("web").installWeb();
  try {
    assert.match(style.textContent, /color-mix.*surface1.*foreground/);
    store.update({ contrast: false });
    assert.doesNotMatch(style.textContent, /color-mix/);
    assert.match(style.textContent, /border-color: transparent/);
  } finally {
    stop();
    store.update(store.defaults);
  }
});
test("多图按顺序插入选区，过滤非图片，保留普通粘贴和附件事件", async () => {
  const { bindPaste } = load("paste");
  let paste;
  const root = {
    addEventListener: (type, cb) => {
      assert.equal(type, "paste");
      paste = cb;
    },
    removeEventListener: (type, cb) => {
      assert.equal(cb, paste);
      paste = null;
    },
  };
  const field = {
    value: "看这里谢谢",
    selectionStart: 1,
    selectionEnd: 3,
    matches: (s) => s === "textarea",
  };
  const inserted = [];
  const off = bindPaste({ closest: () => root }, (text) => inserted.push(text));
  const files = [
    { type: "image/png", name: "截图 1.png" },
    { type: "text/plain", name: "skip.txt" },
    { type: "image/jpeg", name: "photo.jpg" },
  ];
  const event = {
    target: field,
    isTrusted: true,
    clipboardData: {
      files,
      items: files.map((f) => ({
        kind: "file",
        type: f.type,
        getAsFile: () => f,
      })),
    },
  };
  const flush = () => new Promise((resolve) => setTimeout(resolve, 5));
  paste(event);
  await flush();
  assert.deepEqual(inserted, [" [截图 1.png] [photo.jpg] "]);
  paste({ ...event, isTrusted: false });
  paste({ ...event, clipboardData: { files: [] } });
  paste(event);
  field.selectionStart = field.selectionEnd = 0;
  await flush();
  assert.equal(inserted.length, 1);
  paste({ ...event, clipboardData: { files: files.slice(0, 1) } });
  await flush();
  assert.equal(inserted.at(-1), "[截图 1.png] ");
  store.update({ imageNames: false });
  paste(event);
  store.update(store.defaults);
  await flush();
  paste(event);
  off();
  await flush();
  assert.equal(paste, null);
  assert.equal(inserted.length, 2);
});
test("浅深色单独保存，指示环仅调整底轨，可恢复自动颜色", () => {
  const stop = load("web").installWeb();
  try {
    store.update({ darkFill: "#303744", lightFill: "#F1F2F4" });
    assert.match(style.textContent, /--tweaks-fill: #303744/);
    assert.match(
      style.textContent,
      /\.light,\.pluginLight.*--tweaks-fill: #F1F2F4/,
    );
    assert.match(
      style.textContent,
      /context-window-meter.*circle:first-of-type:not\(\[stroke-dasharray\]\)/,
    );
    assert.equal(load("store").read().darkFill, "#303744");
    store.update({ lightFill: null });
    assert.doesNotMatch(style.textContent, /#F1F2F4/);
    assert.match(style.textContent, /#303744/);
    store.update({ lightFill: "red;display:none" });
    assert.doesNotMatch(style.textContent, /display:none/);
    store.update({ contrast: false });
    assert.doesNotMatch(style.textContent, /tweaks-fill|context-window-meter/);
  } finally {
    stop();
    store.update(store.defaults);
  }
});
