import { read } from "./store";

type FileInfo = { type: string; name: string };
type Field = {
  value: string;
  selectionStart: number | null;
  selectionEnd: number | null;
  disabled?: boolean;
  readOnly?: boolean;
  matches(selector: string): boolean;
};
type Paste = {
  isTrusted: boolean;
  target: Field | null;
  clipboardData?: {
    files?: ArrayLike<FileInfo>;
    items?: ArrayLike<{
      kind: string;
      type: string;
      getAsFile?(): FileInfo | null;
    }>;
  } | null;
};
type Root = {
  addEventListener(
    type: "paste",
    listener: (event: Paste) => void,
    capture: boolean,
  ): void;
  removeEventListener(
    type: "paste",
    listener: (event: Paste) => void,
    capture: boolean,
  ): void;
};
type Marker = { closest(selector: string): Root | null };

const raster = /^image\/(?:png|jpe?g|webp|gif)$/i;
function fileNames(data: NonNullable<Paste["clipboardData"]>) {
  const items = Array.from(data.items ?? []).filter(
    (item) => item.kind === "file" && raster.test(item.type),
  );
  const files = items.length
    ? items.map((item) => item.getAsFile?.())
    : Array.from(data.files ?? []);
  return files.flatMap((file) => {
    if (!file || !raster.test(file.type)) return [];
    const name = file.name
      .split(/[\\/]/)
      .pop()
      ?.replace(/[\r\n\t]/g, " ")
      .trim();
    return name ? ["[" + name + "]"] : [];
  });
}

// Bind only to the owning composer. No clipboard permissions, image reads or synthetic pastes.
export function bindPaste(marker: unknown, insert: (text: string) => void) {
  const root = (marker as Marker | null)?.closest?.(
    '[data-testid="message-input-root"]',
  );
  if (!root) return;
  let alive = true;
  const onPaste = (event: Paste) => {
    const field = event.target;
    if (
      !read().imageNames ||
      !event.isTrusted ||
      !event.clipboardData ||
      !field?.matches?.("textarea") ||
      field.readOnly ||
      field.disabled
    )
      return;
    const names = fileNames(event.clipboardData);
    if (!names.length) return;
    const text = field.value;
    const start = field.selectionStart ?? text.length,
      end = field.selectionEnd ?? start;
    const left = start > 0 && /\S/.test(text[start - 1]) ? " " : "";
    const right = end === text.length || /\S/.test(text[end]) ? " " : "";
    // Let Paseo consume the paste first. Don't overwrite a changed draft or move a newer selection.
    setTimeout(() => {
      if (
        !alive ||
        !read().imageNames ||
        field.value !== text ||
        field.selectionStart !== start ||
        field.selectionEnd !== end
      )
        return;
      insert(left + names.join(" ") + right);
    }, 0);
  };
  root.addEventListener("paste", onPaste, true);
  return () => {
    alive = false;
    root.removeEventListener("paste", onPaste, true);
  };
}
