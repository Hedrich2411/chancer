import { useRouter } from "expo-router";
import { ChevronLeft, Settings as SettingsIcon } from "lucide-react-native";
import type { JSX } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CircleButton, Glow } from "@/components/ui";
import { c, font } from "@/lib/theme";

// ponytail: placeholder. Los ajustes reales (tema, sonido, participantes) son Fase 4.
export default function SettingsScreen(): JSX.Element {
  const router = useRouter();
  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={{ flex: 1, backgroundColor: c.bg, paddingTop: 6 }}
    >
      <Glow color={c.primary} size={340} left={20} top={120} opacity={0.22} />

      <View
        className="flex-row items-center justify-between"
        style={{ paddingHorizontal: 20, paddingTop: 2 }}
      >
        <CircleButton Icon={ChevronLeft} color={c.text} onPress={() => router.back()} />
        <Text className="text-sorteo-text" style={{ fontFamily: font.displayBold, fontSize: 18 }}>
          Ajustes
        </Text>
        {/* Spacer para centrar el título frente al botón de atrás */}
        <View style={{ width: 42 }} />
      </View>

      <View className="flex-1 items-center justify-center gap-3">
        <View className="h-16 w-16 items-center justify-center rounded-full border border-sorteo-border bg-sorteo-surface">
          <SettingsIcon size={28} color={c.textMuted} />
        </View>
        <Text className="text-sorteo-text-muted" style={{ fontFamily: font.body, fontSize: 14 }}>
          Pronto
        </Text>
      </View>
    </SafeAreaView>
  );
}
