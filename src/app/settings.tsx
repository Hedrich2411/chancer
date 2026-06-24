import { Settings as SettingsIcon } from "lucide-react-native";
import type { JSX } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Glow } from "@/components/ui";
import { c, font } from "@/lib/theme";

// ponytail: placeholder. Los ajustes reales (tema, sonido, participantes) son Fase 4.
export default function SettingsScreen(): JSX.Element {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 items-center bg-sorteo-bg" style={{ paddingTop: insets.top + 6 }}>
      <Glow color={c.primary} size={340} left={20} top={120} opacity={0.22} />
      <Text
        className="text-sorteo-text"
        style={{ fontFamily: font.displayBold, fontSize: 22, marginTop: 12 }}
      >
        Ajustes
      </Text>
      <View className="flex-1 items-center justify-center gap-3">
        <View className="h-16 w-16 items-center justify-center rounded-full border border-sorteo-border bg-sorteo-surface">
          <SettingsIcon size={28} color={c.textMuted} />
        </View>
        <Text className="text-sorteo-text-muted" style={{ fontFamily: font.body, fontSize: 14 }}>
          Pronto
        </Text>
      </View>
    </View>
  );
}
