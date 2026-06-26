import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Check,
  ChevronLeft,
  Crown,
  Flame,
  Hand,
  House,
  RefreshCw,
  Sparkles,
  X as XIcon,
} from "lucide-react-native";
import { type JSX, useMemo, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Directions, Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Coin } from "@/components/Coin";
import { ShareButton } from "@/components/ShareButton";
import { CircleButton, Glow, PillButton } from "@/components/ui";
import { type CoinSide, useCoinGame } from "@/hooks/useCoinGame";
import { c, font } from "@/lib/theme";

const DARK = "#1A0C10";
const sideLabel = (s: CoinSide) => (s === "cruz" ? "Cruz" : "Sello");
const sideHint = (s: CoinSide) => (s === "cruz" ? "Lado del águila" : "Lado del número");
const BEST_OF = [1, 3, 5, 7];

export default function CoinScreen(): JSX.Element {
  const router = useRouter();
  const g = useCoinGame();
  const shotRef = useRef<View>(null);

  const done = g.state === "done";
  const flipping = g.state === "flipping";
  // Tocar o flickear la moneda hacia arriba la lanza; el resultado lo decide la lógica.
  const tossGesture = useMemo(
    () =>
      Gesture.Race(
        Gesture.Tap().onEnd((_e, ok) => {
          if (ok) runOnJS(g.flip)();
        }),
        Gesture.Fling()
          .direction(Directions.UP)
          .onStart(() => runOnJS(g.flip)())
      ),
    [g.flip]
  );
  const coinSide = g.lastSide ?? g.p1Side;
  const winnerName = g.winner !== null ? g.players[g.winner].name : "";
  const [hi, lo] = [Math.max(...g.scores), Math.min(...g.scores)];
  const shareText = g.lastSide
    ? `🪙 ¡Salió ${sideLabel(g.lastSide)}! ${winnerName} gana ${hi}–${lo} · Sortéalo`
    : "Sortéalo";

  const heroTitle = done && g.lastSide ? `¡Salió ${sideLabel(g.lastSide)}!` : "Cruz o Sello";
  const heroSub = done
    ? `${winnerName} gana la partida con ${hi} a ${lo}.`
    : g.started
      ? `Lanzamiento ${g.flips.length + 1} · vas ${g.scores[0]}–${g.scores[1]}`
      : "Elige tu lado y lanza.";

  const player = (i: number): JSX.Element => {
    const p = g.players[i];
    const isWin = done && g.winner === i;
    return (
      <View
        className="flex-1 flex-row items-center gap-2 rounded-[14px] py-2 px-2.5"
        style={{ borderWidth: isWin ? 1 : 0, borderColor: c.gold, backgroundColor: isWin ? "#FFCB5722" : "transparent" }}
      >
        <View
          className="h-7 w-7 items-center justify-center rounded-full"
          style={{ backgroundColor: p.color }}
        >
          <Text style={{ fontFamily: font.displayBold, fontSize: 12, color: DARK }}>{p.name[0]}</Text>
        </View>
        <View className="flex-1">
          <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{p.name}</Text>
          <Text style={{ fontFamily: font.body, fontSize: 10, color: isWin ? c.gold : c.textMuted }}>
            {sideLabel(g.sideOf(i))}
          </Text>
        </View>
        <Text style={{ fontFamily: font.displayBold, fontSize: 22, color: isWin ? c.gold : c.textMuted }}>
          {g.scores[i]}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow color={c.gold} size={360} left={-80} top={80} opacity={0.22} />
      <Glow color={c.primary} size={320} left={160} top={-40} opacity={0.28} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 16, gap: 14 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header: back (chrome) + mejor de */}
        <View className="flex-row items-center justify-between">
          <CircleButton Icon={ChevronLeft} color={c.text} onPress={() => router.back()} />
          <View
            className="flex-row items-center gap-1.5 rounded-full border py-1.5 pl-2.5 pr-3"
            style={{ backgroundColor: "#262052CC", borderColor: c.border }}
          >
            <Flame size={12} color={c.primary} />
            <Text style={{ fontFamily: font.bodySemibold, fontSize: 11, color: c.text }}>
              Mejor de {g.bestOf}
            </Text>
          </View>
        </View>

        {/* Hero */}
        <View className="gap-1.5">
          <View
            className={`flex-row items-center gap-1.5 self-start rounded-full ${done ? "border py-[5px] px-3" : "py-1 px-2.5"}`}
            style={done ? { backgroundColor: "#FF6B7A26", borderColor: c.coral } : { backgroundColor: "#FFCB571F" }}
          >
            {done ? (
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.coral }} />
            ) : (
              <Sparkles size={10} color={c.gold} />
            )}
            <Text style={{ fontFamily: font.bodyBold, fontSize: 10, letterSpacing: 1.6, color: done ? c.coral : c.gold }}>
              {done ? "GANADOR DE LA PARTIDA" : "JUEGO RÁPIDO · 2 JUGADORES"}
            </Text>
          </View>
          <Text style={{ fontFamily: font.displayBold, fontSize: 30, lineHeight: 33, color: c.text }}>
            {heroTitle}
          </Text>
          <Text style={{ fontFamily: font.body, fontSize: 14, color: c.textMuted }}>{heroSub}</Text>
        </View>

        {/* Captura: moneda + marcador */}
        <View ref={shotRef} collapsable={false} className="gap-3.5" style={{ backgroundColor: c.bg }}>
          {/* Coin stage — toca o flickea para lanzar */}
          <GestureDetector gesture={tossGesture}>
            <View className="items-center justify-center" style={{ height: done ? 240 : 220 }}>
              <Glow color={c.gold} size={done ? 300 : 250} left={done ? 45 : 70} top={0} opacity={0.5} />
              <Coin side={coinSide} flipping={flipping} size={done ? 224 : 172} durationMs={1050} />
            </View>
          </GestureDetector>

          {/* Score (cuando ya empezó) — P1 · VS · P2 */}
          {g.started && (
            <View
              className="flex-row items-center gap-2 rounded-[18px] border p-3"
              style={{ borderColor: c.border, backgroundColor: c.surface }}
            >
              {player(0)}
              <Text style={{ fontFamily: font.displayBold, fontSize: 12, color: c.textDim }}>VS</Text>
              {player(1)}
            </View>
          )}
        </View>

        {!done && (
          <View className="flex-row items-center justify-center gap-1.5">
            <Hand size={13} color={c.textDim} />
            <Text style={{ fontFamily: font.body, fontSize: 12, color: c.textDim }}>
              Toca o desliza la moneda para lanzarla
            </Text>
          </View>
        )}

        {/* Setup (sólo antes de empezar) */}
        {!g.started && (
          <>
            <View className="flex-row gap-3">
              {(["cruz", "sello"] as CoinSide[]).map((s) => {
                const sel = g.p1Side === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => g.chooseSide(s)}
                    className="flex-1 h-[108px] items-center justify-center gap-1.5 rounded-[28px] p-2.5"
                    style={{
                      borderWidth: sel ? 2 : 1,
                      borderColor: sel ? c.primary : c.border,
                      backgroundColor: sel ? "#7C6CFF1F" : c.surface,
                    }}
                  >
                    {sel && (
                      <View
                        className="absolute top-2 right-2 h-[22px] w-[22px] items-center justify-center rounded-full"
                        style={{ backgroundColor: c.primary }}
                      >
                        <Check size={13} color={c.text} />
                      </View>
                    )}
                    {s === "cruz" ? (
                      <XIcon size={42} color={sel ? c.primary : c.textMuted} />
                    ) : (
                      <Crown size={42} color={sel ? c.primary : c.textMuted} />
                    )}
                    <Text style={{ fontFamily: font.displayBold, fontSize: 14, letterSpacing: 1.2, color: c.text }}>
                      {s.toUpperCase()}
                    </Text>
                    <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textMuted }}>
                      {sideHint(s)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Jugadores */}
            <View
              className="gap-1.5 rounded-[18px] border py-2.5 px-3.5"
              style={{ borderColor: c.border, backgroundColor: c.surface }}
            >
              {g.players.map((p, i) => (
                <View key={p.name} className="flex-row items-center gap-2.5">
                  <View
                    className="h-[30px] w-[30px] items-center justify-center rounded-full"
                    style={{ backgroundColor: p.color }}
                  >
                    <Text style={{ fontFamily: font.displayBold, fontSize: 13, color: DARK }}>{p.name[0]}</Text>
                  </View>
                  <View className="flex-1">
                    <Text style={{ fontFamily: font.bodySemibold, fontSize: 14, color: c.text }}>{p.name}</Text>
                    <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textMuted }}>
                      eligió {sideLabel(g.sideOf(i))}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Mejor de */}
            <View className="flex-row items-center gap-2.5">
              <Text style={{ fontFamily: font.bodySemibold, fontSize: 13, color: c.textMuted }}>Mejor de</Text>
              <View
                className="flex-1 flex-row gap-1 rounded-full border p-1"
                style={{ borderColor: c.border, backgroundColor: c.surface }}
              >
                {BEST_OF.map((n) => {
                  const sel = g.bestOf === n;
                  return (
                    <Pressable
                      key={n}
                      onPress={() => g.chooseBestOf(n)}
                      className="flex-1 h-[30px] items-center justify-center rounded-full"
                      style={{ backgroundColor: sel ? c.primary : "transparent" }}
                    >
                      <Text style={{ fontFamily: font.displayBold, fontSize: 13, color: sel ? c.text : c.textMuted }}>
                        {n}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {/* Historial (cuando ya empezó) */}
        {g.started && g.flips.length > 0 && (
          <View className="gap-2">
            <Text style={{ fontFamily: font.bodyBold, fontSize: 11, letterSpacing: 2, color: c.textMuted }}>
              HISTORIAL
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {g.flips.map((s, i) => {
                const isCruz = s === "cruz";
                return (
                  <View
                    key={i}
                    className="items-center gap-1 w-[54px] rounded-[14px] border py-2"
                    style={{
                      borderColor: isCruz ? c.gold : c.border,
                      backgroundColor: isCruz ? "#FFCB571F" : c.surface,
                    }}
                  >
                    <View
                      className="h-[22px] w-[22px] rounded-full"
                      style={{ backgroundColor: isCruz ? c.gold : c.surface2 }}
                    />
                    <Text style={{ fontFamily: font.bodyBold, fontSize: 9, color: isCruz ? c.gold : c.textMuted }}>
                      {s.toUpperCase()}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Actions */}
        <View className="gap-2.5 pt-0.5">
          {done ? (
            <>
              <Pressable onPress={g.reset}>
                <LinearGradient colors={[c.primary, c.primaryDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.6 }} style={ctaStyle}>
                  <RefreshCw size={20} color="#FFFFFF" />
                  <Text style={ctaText}>Revancha</Text>
                </LinearGradient>
              </Pressable>
              <View className="flex-row gap-2.5">
                <ShareButton targetRef={shotRef} message={shareText} style={{ flex: 1 }} />
                <PillButton
                  label="Salir"
                  Icon={House}
                  variant="secondary"
                  onPress={() => router.back()}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : (
            <>
              <Pressable onPress={g.flip} disabled={flipping} style={{ opacity: flipping ? 0.6 : 1 }}>
                <LinearGradient colors={[c.primary, c.primaryDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.6 }} style={ctaStyle}>
                  <Sparkles size={20} color="#FFFFFF" />
                  <Text style={ctaText}>
                    {flipping ? "Lanzando…" : g.started ? "Siguiente lanzamiento" : "Lanzar moneda"}
                  </Text>
                </LinearGradient>
              </Pressable>
              {!g.started && (
                <Pressable onPress={g.flipMany} className="items-center pt-0.5">
                  <Text style={{ fontFamily: font.bodySemibold, fontSize: 12, color: c.gold }}>
                    Lanzar la partida de un tirón →
                  </Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const ctaStyle = {
  height: 56,
  borderRadius: 999,
  flexDirection: "row" as const,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  gap: 10,
};
const ctaText = { fontFamily: font.displayBold, fontSize: 17, color: "#FFFFFF" };
