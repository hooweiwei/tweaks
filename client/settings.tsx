import { useTranslation } from "@getpaseo/plugin/client";
import { messages } from "./messages";
import { useState, useEffect } from "react";
import { Text, View, Platform, TextInput, Pressable } from "react-native";
import type { PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  SettingsAction,
  SettingsRow,
  SettingsCard,
  SettingsSection,
  SettingsSelect,
  SettingsSwitch,
} from "@getpaseo/plugin/client/ui";
import { defaults, usePrefs, update } from "./store";
const options = (values: Record<string, string>) =>
  Object.entries(values).map(([value, label]) => ({ value, label }));
const range = (
  from: number,
  to: number,
  step: number,
  format: (v: number) => string,
) =>
  Array.from({ length: (to - from) / step + 1 }, (_, i) => ({
    value: String(from + i * step),
    label: format(from + i * step),
  }));
function FillSetting({
  mode,
  theme,
}: {
  mode: "lightFill" | "darkFill";
  theme: PluginSurfaceProps["theme"];
}) {
  const { t } = useTranslation(messages);
  const value = usePrefs()[mode];
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);
  const light = mode === "lightFill";
  const label = light ? t("lightFill") : t("darkFill");
  const presets = light
    ? ["#F1F2F4", "#E5E9EF", "#F2EDE5"]
    : ["#292B2E", "#303744", "#383331"];
  const c = theme.colors;
  const valid = /^#?[0-9a-f]{6}$/i.test(draft);
  function change(raw: string) {
    const v = raw.trim();
    setDraft(v);
    if (!v) update({ [mode]: null });
    else if (/^#?[0-9a-f]{6}$/i.test(v))
      update({ [mode]: "#" + v.replace(/^#/, "").toUpperCase() });
  }
  return (
    <SettingsRow
      label={label}
      error={draft && !valid ? t("invalid") + presets[0] : undefined}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        {presets.map((color) => (
          <Pressable
            key={color}
            accessibilityRole="button"
            accessibilityLabel={label + " " + color}
            onPress={() => change(color)}
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: color,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {value === color ? (
              <Text style={{ color: light ? "#191919" : "#FFFFFF" }}>✓</Text>
            ) : null}
          </Pressable>
        ))}
        {value && !presets.includes(value) ? (
          <View
            accessibilityLabel={label + t("current") + value}
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              backgroundColor: value,
            }}
          />
        ) : null}
        <TextInput
          accessibilityLabel={label + t("hex")}
          value={draft}
          onChangeText={change}
          autoCorrect={false}
          placeholder={t("auto")}
          placeholderTextColor={c.foregroundMuted}
          style={{
            width: 96,
            paddingHorizontal: 8,
            paddingVertical: 6,
            borderRadius: 8,
            backgroundColor: c.surface2,
            color: c.foreground,
            fontSize: theme.fontSize?.base ?? 14,
          }}
        />
        <Pressable accessibilityRole="button" onPress={() => change("")}>
          <Text style={{ color: c.foreground }}>{t("auto")}</Text>
        </Pressable>
      </View>
    </SettingsRow>
  );
}
export function Settings({ theme }: PluginSurfaceProps) {
  const { t } = useTranslation(messages);
  const p = usePrefs(),
    web = Platform.OS === "web";
  const size = theme.fontSize?.code ?? 14;
  return (
    <View testID="tweaks-settings" style={{ gap: 20 }}>
      <SettingsSection title={t("terminal")} info={t("terminalHelp")}>
        <SettingsCard>
          <SettingsSwitch
            label={t("layout")}
            value={p.terminal}
            disabled={!web}
            onValueChange={(terminal) => update({ terminal })}
          />
          <SettingsSelect
            label={t("padding")}
            disabled={!web || !p.terminal}
            value={String(p.padding)}
            options={range(0, 32, 1, (v) => v + " px")}
            onValueChange={(v) => update({ padding: Number(v) })}
          />
          <SettingsSelect
            label={t("line")}
            disabled={!web || !p.terminal}
            value={String(p.line)}
            options={range(100, 160, 5, (v) => (v / 100).toFixed(2))}
            onValueChange={(v) => update({ line: Number(v) })}
          />
          <SettingsSelect
            label={t("font")}
            hint={t("fontHint")}
            disabled={!web || !p.terminal}
            value={p.maple ? "maple" : "auto"}
            options={options({
              auto: t("follow"),
              maple: "JetBrains Maple Mono",
            })}
            onValueChange={(v) => update({ maple: v === "maple" })}
          />
          <SettingsSelect
            label={t("weight")}
            hint={t("weightHint")}
            disabled={!web || !p.terminal}
            value={p.weight}
            options={["auto", "400", "500", "600", "700"].map((value, i) => ({
              value,
              label: [
                t("follow"),
                t("regular"),
                t("medium"),
                t("semi"),
                t("bold"),
              ][i],
            }))}
            onValueChange={(weight) =>
              update({ weight: weight as typeof p.weight })
            }
          />
        </SettingsCard>
        <View
          style={{
            padding: p.terminal ? p.padding : 0,
            borderWidth: 1,
            borderRadius: 10,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface0,
          }}
        >
          <Text
            style={{
              color: theme.colors.foreground,
              fontFamily: web
                ? p.terminal && p.maple
                  ? "JetBrains Maple Mono, Menlo, monospace"
                  : "JetBrains Mono, Menlo, monospace"
                : "monospace",
              fontWeight:
                p.terminal && p.weight !== "auto" ? p.weight : "normal",
              fontSize: size,
              lineHeight: Math.round(size * (p.terminal ? p.line / 100 : 1)),
            }}
          >
            {t("sample")}
          </Text>
        </View>
      </SettingsSection>
      <SettingsSection title={t("interface")}>
        <SettingsCard>
          <SettingsSwitch
            label={t("borders")}
            hint={t("borderHint")}
            disabled={!web}
            value={p.borders}
            onValueChange={(borders) => update({ borders })}
          />
          <SettingsSwitch
            label={t("contrast")}
            hint={t("contrastHint")}
            disabled={!web}
            value={p.contrast}
            onValueChange={(contrast) => update({ contrast })}
          />
          {web && p.contrast ? (
            <FillSetting mode="lightFill" theme={theme} />
          ) : null}
          {web && p.contrast ? (
            <FillSetting mode="darkFill" theme={theme} />
          ) : null}
          <SettingsSwitch
            label={t("paste")}
            hint={t("pasteHint")}
            disabled={!web}
            value={p.imageNames}
            onValueChange={(imageNames) => update({ imageNames })}
          />
          <SettingsSwitch
            label={t("corners")}
            hint={t("cornerHint")}
            value={p.corners}
            disabled={!web}
            onValueChange={(corners) => update({ corners })}
          />
          <SettingsSelect
            label={t("style")}
            disabled={!web || !p.corners}
            value={p.radius}
            options={options({
              compact: t("compact"),
              normal: t("normal"),
              soft: t("soft"),
            })}
            onValueChange={(v) => update({ radius: v as typeof p.radius })}
          />
        </SettingsCard>
      </SettingsSection>
      <SettingsCard>
        <SettingsAction
          label={t("reset")}
          hint={t("resetHint")}
          actionLabel={t("restore")}
          onPress={() => update(defaults)}
        />
      </SettingsCard>
      <Text
        style={{
          color: theme.colors.foregroundMuted,
          fontSize: theme.fontSize?.sm ?? 12,
        }}
      >
        Tweaks · © 2026 hooweiwei
      </Text>
    </View>
  );
}
