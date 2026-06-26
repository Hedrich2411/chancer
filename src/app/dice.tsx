import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronLeft, Dices, History, Smartphone, Sparkles } from "lucide-react-native";
import { type JSX, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Dice } from "@/components/Dice";
import { DiceCelebration } from "@/components/DiceCelebration";
import { DiceHistorySheet } from "@/components/DiceHistorySheet";
import { ShareButton } from "@/components/ShareButton";
import { CircleButton, Glow } from "@/components/ui";
import { useDiceGame } from "@/hooks/useDiceGame";
import { classifyRoll } from "@/lib/draw";
import { c, font, radius } from "@/lib/theme";

const TILTS = [-7, 7, -4];

export default function DiceScreen(): JSX.Element {
  const router = useRouter();
  const { state, faces, total, intensity, count, setDiceCount, tapRoll, history, clearHistory } =
    useDiceGame();
  const [historyOpen, setHistoryOpen] = useState(false);
  const shotRef = useRef<View>(null);

  const dieSize = count >= 3 ? 84 : 104;
  const rolling = state === "rolling";
  // Tirada especial (dobles/triples/máximo) ya asentada → celebración.
  const special = state === "settled" ? classifyRoll(faces) : null;
  const shareText = `🎲 ${faces.join(" + ")} = ${total} · Sortéalo`;

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow color={c.coral} size={380} left={-100} top={120} opacity={0.26} />
      <Glow color={c.pink} size={320} left={150} top={-60} opacity={0.22} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 16, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <CircleButton Icon={ChevronLeft} color={c.text} onPress={() => router.back()} />
          <View className="items-center gap-px">
            <Text
              className="text-sorteo-text"
              style={{ fontFamily: font.displayBold, fontSize: 18 }}
            >
              Dados
            </Text>
            <Text className="text-sorteo-text-dim" style={{ fontFamily: font.body, fontSize: 11 }}>
              Sorteo al azar
            </Text>
          </View>
          <CircleButton Icon={History} color={c.textMuted} onPress={() => setHistoryOpen(true)} />
        </View>

        {/* Count selector */}
        <View className="flex-row items-center justify-between">
          <Text
            className="text-sorteo-text-muted"
            style={{ fontFamily: font.bodySemibold, fontSize: 14 }}
          >
            Cantidad de dados
          </Text>
          <View className="flex-row gap-1 rounded-full border border-sorteo-border bg-sorteo-surface p-1">
            {[1, 2, 3].map((n) => {
              const active = n === count;
              const label = (
                <Text
                  className={active ? "text-white" : "text-sorteo-text-muted"}
                  style={{ fontFamily: font.displayBold, fontSize: 15 }}
                >
                  {n}
                </Text>
              );
              return (
                <Pressable key={n} onPress={() => setDiceCount(n)}>
                  {active ? (
                    <LinearGradient
                      colors={[c.coral, c.pink]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        width: 38,
                        height: 34,
                        borderRadius: 999,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {label}
                    </LinearGradient>
                  ) : (
                    <View
                      className="items-center justify-center rounded-full"
                      style={{ width: 38, height: 34 }}
                    >
                      {label}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View ref={shotRef} collapsable={false} style={{ gap: 20, backgroundColor: c.bg }}>
          {/* Dice stage */}
          <View
            className="overflow-hidden border border-sorteo-border"
            style={{ height: 300, borderRadius: radius.md }}
          >
            <LinearGradient
              colors={[c.surface2, c.bg2]}
              style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}
            />
            <Glow color={c.coral} size={280} left={35} top={20} opacity={0.35} />
            <Text
              className="absolute text-sorteo-text-dim"
              style={{ left: 24, top: 22, fontFamily: font.bodySemibold, fontSize: 12 }}
            >
              Resultado del sorteo
            </Text>
            <Sparkles
              size={20}
              color={c.gold}
              style={{ position: "absolute", right: 90, top: 64 }}
            />
            <Sparkles
              size={14}
              color={c.gold}
              style={{ position: "absolute", left: 60, top: 80 }}
            />
            <Sparkles
              size={12}
              color={c.pink}
              style={{ position: "absolute", right: 30, top: 150 }}
            />
            <View
              className="flex-1 flex-row items-center justify-center"
              style={{ gap: count >= 3 ? 12 : 18 }}
            >
              {faces.map((f, i) => (
                <Dice
                  key={i}
                  face={f}
                  state={state}
                  intensity={intensity}
                  size={dieSize}
                  tilt={TILTS[i % TILTS.length]}
                />
              ))}
            </View>
            {special && <DiceCelebration key={history.length} type={special} count={count} />}
          </View>

          {/* Result card */}
          <View
            className="flex-row justify-between border border-sorteo-border bg-sorteo-surface"
            style={{ borderRadius: radius.sm, paddingVertical: 16, paddingHorizontal: 20 }}
          >
            <View className="gap-0.5">
              <Text
                className="text-sorteo-text-muted"
                style={{ fontFamily: font.bodySemibold, fontSize: 12 }}
              >
                Total del sorteo
              </Text>
              <Text
                className="text-sorteo-gold"
                style={{ fontFamily: font.displayBold, fontSize: 46, lineHeight: 50 }}
              >
                {rolling ? "—" : total}
              </Text>
            </View>
            <View className="items-end gap-1.5">
              {faces.map((f, i) => (
                <View
                  key={i}
                  className="flex-row items-center gap-2 rounded-full bg-sorteo-surface2"
                  style={{ paddingVertical: 6, paddingLeft: 10, paddingRight: 12 }}
                >
                  <Text
                    className="text-sorteo-text-muted"
                    style={{ fontFamily: font.body, fontSize: 12 }}
                  >
                    Dado {i + 1}
                  </Text>
                  <Text
                    className="text-sorteo-text"
                    style={{ fontFamily: font.displayBold, fontSize: 14 }}
                  >
                    {rolling ? "?" : f}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="gap-3">
          <Pressable onPress={tapRoll} disabled={rolling} style={{ opacity: rolling ? 0.6 : 1 }}>
            <LinearGradient
              colors={[c.coral, c.pink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.6 }}
              style={{
                height: 62,
                borderRadius: 999,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 11,
                shadowColor: c.coral,
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.5,
                shadowRadius: 20,
                elevation: 10,
              }}
            >
              <Dices size={24} color="#FFFFFF" />
              <Text className="text-white" style={{ fontFamily: font.displayBold, fontSize: 17 }}>
                Tocar para lanzar
              </Text>
            </LinearGradient>
          </Pressable>
          <ShareButton targetRef={shotRef} message={shareText} disabled={rolling} />
          <View className="flex-row items-center justify-center gap-2">
            <Smartphone size={15} color={c.textDim} />
            <Text className="text-sorteo-text-dim" style={{ fontFamily: font.body, fontSize: 13 }}>
              o agita el teléfono para lanzar
            </Text>
          </View>
        </View>
      </ScrollView>

      <DiceHistorySheet
        isOpen={historyOpen}
        onOpenChange={setHistoryOpen}
        history={history}
        onClear={clearHistory}
      />
    </SafeAreaView>
  );
}
