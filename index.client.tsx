import type { PluginClientContext } from "@getpaseo/plugin/client";
import { installWeb } from "./client/web";
import { Composer } from "./client/composer";
import { Settings } from "./client/settings";
export default function contribute(client: PluginClientContext) {
  const settings = client.addSettingsScreen({
    id: "preferences",
    title: "Tweaks",
    icon: "SlidersHorizontal",
    Component: Settings,
  });
  const removeComposer = client.addComposerItem({
    id: "paste-image-names",
    Component: Composer,
  });
  const stop = installWeb();
  return () => {
    removeComposer();
    stop();
    settings();
  };
}
