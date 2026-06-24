import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  Plus,
  RotateCw,
  Settings,
  Smartphone,
  Sparkles,
  Trophy,
} from "lucide-react-native";
import type { JSX } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CircleButton, Glow } from "@/components/ui";
import { Wheel } from "@/components/Wheel";
import { useWheelGame } from "@/hooks/useWheelGame";
import { c, font, radius } from "@/lib/theme";

const NAMES = ["Sofía", "Mateo", "Valentina", "Diego", "Camila", "Lucas", "Isabela", "Tomás"];
const DOTS = [c.primary, c.gold, c.coral, c.teal, c.pink, c.goldDeep, c.primaryDeep, c.coral];

export default function WheelScreen(): JSX.Element {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { rotation, state, winner, spin } = useWheelGame(NAMES.length);

  const spinning = state === "spinning";

  return (
    <View className="flex-1 bg-sorteo-bg">
      <Glow color={c.primary} size={360} left={-60} top={120} opacity={0.26} />
      <Glow color={c.pink} size={300} left={170} top={-40} opacity={0.2} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: insets.top + 6, paddingHorizontal: 20, paddingBottom: 16, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <CircleButton Icon={ChevronLeft} color={c.text} size={44} onPress={() => router.navigate("/")} />
          <Text className="text-sorteo-text" style={{ fontFamily: font.displayBold, fontSize: 22 }}>
            Ruleta
          </Text>
          <CircleButton Icon={Settings} color={c.text} size={44} />
        </View>

        {/* Wheel stage */}
        <View className="items-center justify-center" style={{ height: 338 }}>
          <Glow color={c.primary} size={320} left={15} top={9} opacity={0.4} />
          <Wheel rotation={rotation} names={NAMES} />
        </View>

        {/* Result banner */}
        {state === "done" && winner !== null && (
          <LinearGradient
            colors={["#48381C", "#2A2150"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              borderRadius: radius.sm,
              borderWidth: 1.5,
              borderColor: c.gold,
              paddingVertical: 12,
              paddingHorizontal: 14,
            }}
          >
            <LinearGradient
              colors={["#FFE08A", c.goldDeep]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{ width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" }}
            >
              <Trophy size={24} color="#3A2A0E" />
            </LinearGradient>
            <View className="flex-1 gap-0.5">
              <Text className="text-sorteo-gold" style={{ fontFamily: font.bodyBold, fontSize: 10, letterSpacing: 1.6 }}>
                GANADOR DEL GIRO
              </Text>
              <Text className="text-sorteo-text" style={{ fontFamily: font.displayBold, fontSize: 19 }}>
                ¡Ganó {NAMES[winner]}!
              </Text>
            </View>
            <Sparkles size={22} color={c.gold} />
          </LinearGradient>
        )}

        {/* Participants */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-sorteo-text" style={{ fontFamily: font.displayBold, fontSize: 15 }}>
              Participantes
            </Text>
            <Text className="text-sorteo-text-muted" style={{ fontFamily: font.body, fontSize: 12 }}>
              {NAMES.length} en juego
            </Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {NAMES.map((name, i) => (
              <View
                key={name}
                className="flex-row items-center gap-1.5 rounded-full border border-sorteo-border bg-sorteo-surface2"
                style={{ paddingVertical: 7, paddingLeft: 9, paddingRight: 12 }}
              >
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: DOTS[i % DOTS.length] }} />
                <Text className="text-sorteo-text" style={{ fontFamily: font.bodySemibold, fontSize: 12 }}>
                  {name}
                </Text>
              </View>
            ))}
            {/* ponytail: editar participantes es Fase 4; el chip es visual por ahora */}
            <View
              className="flex-row items-center gap-1 rounded-full border border-dashed border-sorteo-border"
              style={{ paddingVertical: 7, paddingLeft: 9, paddingRight: 12 }}
            >
              <Plus size={14} color={c.textMuted} />
              <Text className="text-sorteo-text-muted" style={{ fontFamily: font.bodySemibold, fontSize: 12 }}>
                Añadir
              </Text>
            </View>
          </View>
        </View>

        {/* Spin */}
        <View className="gap-3">
          <Pressable onPress={spin} disabled={spinning} style={{ opacity: spinning ? 0.6 : 1 }}>
            <LinearGradient
              colors={[c.primary, c.pink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: 60,
                borderRadius: 999,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                shadowColor: c.primary,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.5,
                shadowRadius: 16,
                elevation: 10,
              }}
            >
              <RotateCw size={22} color="#FFFFFF" />
              <Text className="text-white" style={{ fontFamily: font.displayBold, fontSize: 19 }}>
                {spinning ? "Girando…" : "Girar"}
              </Text>
            </LinearGradient>
          </Pressable>
          <View className="flex-row items-center justify-center gap-1.5">
            <Smartphone size={14} color={c.textDim} />
            <Text className="text-sorteo-text-muted" style={{ fontFamily: font.body, fontSize: 12 }}>
              o agita el teléfono
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
