import { useLayoutEffect, useRef } from "react";
import { View, Platform } from "react-native";
import { useComposer } from "@getpaseo/plugin/client";
import { bindPaste } from "./paste";
export function Composer() {
  const handle = useComposer();
  const current = useRef(handle);
  const marker = useRef<View>(null);
  useLayoutEffect(() => {
    current.current = handle;
  }, [handle]);
  useLayoutEffect(() => {
    if (Platform.OS === "web")
      return bindPaste(marker.current, (text) =>
        current.current.insertText(text),
      );
  }, []);
  return Platform.OS === "web" ? (
    <View ref={marker} collapsable={false} style={{ display: "none" }} />
  ) : null;
}
