import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Check,
  ChevronLeft,
  Crown,
  House,
  RefreshCw,
  Sparkles,
  X as XIcon,
} from "lucide-react-native";
import { type JSX, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Coin } from "@/components/Coin";
import { ShareButton } from "@/components/ShareButton";
import { CircleButton, Glow } from "@/components/ui";
import { type CoinSide, useCoinGame } from "@/hooks/useCoinGame";
import { c, font, radius } from "@/lib/theme";

const sideLabel = (s: CoinSide) => (s === "cruz" ? "Cruz" : "Sello");
const BEST_OF = [1, 3, 5, 7];

export default function CoinScreen(): JSX.Element {
  const router = useRouter();
  const g = useCoinGame();
  const shotRef = useRef<View>(null);

  const done = g.state === "done";
  const flipping = g.state === "flipping";
  const coinSide = g.lastSide ?? g.p1Side;
  const winnerName = g.winner !== null ? g.players[g.winner].name : "";
  const [hi, lo] = [Math.max(...g.scores), Math.min(...g.scores)];
  const shareText = g.lastSide
    ? `🪙 ¡Salió ${sideLabel(g.lastSide)}! ${winnerName} gana ${hi}–${lo} · Sortéalo`
    : "Sortéalo";

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow color={c.gold} size={360} left={-80} top={80} opacity={0.22} />
      <Glow color={c.primary} size={320} left={160} top={-40} opacity={0.28} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 16, gap: 14 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header — mismo patrón que dados/ruleta */}
        <View className="flex-row items-center justify-between">
          <CircleButton Icon={ChevronLeft} color={c.text} onPress={() => router.back()} />
          <View className="items-center gap-px">
            <Text style={{ fontFamily: font.displayBold, fontSize: 18, color: c.text }}>
              Moneda
            </Text>
            <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textDim }}>
              Cara o cruz
            </Text>
          </View>
          <View style={{ width: 42 }} />
        </View>

        {/* Intro */}
        <View style={{ gap: 4 }}>
          {done && g.lastSide && (
            <Text
              style={{ fontFamily: font.displayBold, fontSize: 28, color: c.text, lineHeight: 32 }}
            >
              {`¡Salió ${sideLabel(g.lastSide)}!`}
            </Text>
          )}
          <Text style={{ fontFamily: font.body, fontSize: 13, color: c.textMuted }}>
            {done
              ? `${winnerName} gana la partida con ${hi} a ${lo}.`
              : g.started
                ? `Lanzamiento ${g.flips.length + 1} · vas ${g.scores[0]}–${g.scores[1]}`
                : "Elige tu lado y lanza."}
          </Text>
        </View>

        {/* Captura: moneda + marcador */}
        <View ref={shotRef} collapsable={false} style={{ gap: 14, backgroundColor: c.bg }}>
          {/* Coin stage */}
          <View
            style={{ height: done ? 240 : 200, alignItems: "center", justifyContent: "center" }}
          >
            <Glow
              color={c.gold}
              size={done ? 300 : 250}
              left={done ? 45 : 70}
              top={0}
              opacity={0.5}
            />
            <Coin side={coinSide} flipping={flipping} size={done ? 224 : 172} />
          </View>

          {/* Score (cuando ya empezó) */}
          {g.started && (
            <View
              style={{
                gap: 10,
                borderRadius: radius.sm,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.border,
                padding: 14,
              }}
            >
              {g.players.map((p, i) => {
                const isWinner = done && g.winner === i;
                return (
                  <View
                    key={p.name}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      borderRadius: 14,
                      paddingVertical: 8,
                      paddingHorizontal: 10,
                      backgroundColor: isWinner ? "#FFCB5722" : "transparent",
                      borderWidth: isWinner ? 1 : 0,
                      borderColor: c.gold,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 999,
                        backgroundColor: p.color,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontFamily: font.displayBold, fontSize: 13, color: c.text }}>
                        {p.name[0]}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>
                        {p.name}
                      </Text>
                      <Text
                        style={{
                          fontFamily: font.body,
                          fontSize: 10,
                          color: isWinner ? c.gold : c.textMuted,
                        }}
                      >
                        {sideLabel(g.sideOf(i))}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: font.displayBold,
                        fontSize: 24,
                        color: isWinner ? c.gold : c.textMuted,
                      }}
                    >
                      {g.scores[i]}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Setup (sólo antes de empezar) */}
        {!g.started && (
          <>
            <View style={{ flexDirection: "row", gap: 12 }}>
              {(["cruz", "sello"] as CoinSide[]).map((s) => {
                const sel = g.p1Side === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => g.chooseSide(s)}
                    style={{
                      flex: 1,
                      gap: 6,
                      height: 108,
                      borderRadius: radius.md,
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 10,
                      backgroundColor: sel ? "#7C6CFF1F" : c.surface,
                      borderWidth: sel ? 2 : 1,
                      borderColor: sel ? c.primary : c.border,
                    }}
                  >
                    {sel && (
                      <View
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          width: 22,
                          height: 22,
                          borderRadius: 999,
                          backgroundColor: c.primary,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Check size={13} color={c.text} />
                      </View>
                    )}
                    {s === "cruz" ? (
                      <XIcon size={42} color={c.primary} />
                    ) : (
                      <Crown size={42} color={c.textMuted} />
                    )}
                    <Text
                      style={{
                        fontFamily: font.displayBold,
                        fontSize: 14,
                        letterSpacing: 1.2,
                        color: c.text,
                      }}
                    >
                      {s.toUpperCase()}
                    </Text>
                    <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textMuted }}>
                      {s === "cruz" ? "Lado del águila" : "Lado del número"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Jugadores */}
            <View
              style={{
                gap: 6,
                borderRadius: radius.sm,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.border,
                paddingVertical: 10,
                paddingHorizontal: 14,
              }}
            >
              {g.players.map((p, i) => (
                <View key={p.name} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 999,
                      backgroundColor: p.color,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontFamily: font.displayBold, fontSize: 13, color: c.text }}>
                      {p.name[0]}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bodySemibold, fontSize: 14, color: c.text }}>
                      {p.name}
                    </Text>
                    <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textMuted }}>
                      eligió {sideLabel(g.sideOf(i))}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Mejor de */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text style={{ fontFamily: font.bodySemibold, fontSize: 13, color: c.textMuted }}>
                Mejor de
              </Text>
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  gap: 4,
                  borderRadius: 999,
                  backgroundColor: c.surface,
                  borderWidth: 1,
                  borderColor: c.border,
                  padding: 4,
                }}
              >
                {BEST_OF.map((n) => {
                  const sel = g.bestOf === n;
                  return (
                    <Pressable
                      key={n}
                      onPress={() => g.chooseBestOf(n)}
                      style={{
                        flex: 1,
                        height: 30,
                        borderRadius: 999,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: sel ? c.primary : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: font.displayBold,
                          fontSize: 13,
                          color: sel ? c.text : c.textMuted,
                        }}
                      >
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
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: font.bodyBold,
                fontSize: 11,
                letterSpacing: 2,
                color: c.textMuted,
              }}
            >
              HISTORIAL
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {g.flips.map((s, i) => (
                <View
                  key={i}
                  style={{
                    alignItems: "center",
                    gap: 4,
                    width: 54,
                    borderRadius: 14,
                    paddingVertical: 8,
                    backgroundColor: s === "cruz" ? "#FFCB571F" : c.surface,
                    borderWidth: 1,
                    borderColor: s === "cruz" ? c.gold : c.border,
                  }}
                >
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 999,
                      backgroundColor: s === "cruz" ? c.gold : c.surface2,
                    }}
                  />
                  <Text
                    style={{
                      fontFamily: font.bodyBold,
                      fontSize: 9,
                      color: s === "cruz" ? c.gold : c.textMuted,
                    }}
                  >
                    {s.toUpperCase()}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={{ gap: 10, paddingTop: 2 }}>
          {done ? (
            <>
              <Pressable onPress={g.reset}>
                <LinearGradient
                  colors={[c.primary, c.primaryDeep]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.6 }}
                  style={ctaStyle}
                >
                  <RefreshCw size={20} color="#FFFFFF" />
                  <Text style={ctaText}>Revancha</Text>
                </LinearGradient>
              </Pressable>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <ShareButton targetRef={shotRef} message={shareText} style={{ flex: 1 }} />
                <Pressable onPress={() => router.back()} style={{ flex: 1 }}>
                  <View style={secStyle}>
                    <House size={16} color={c.textMuted} />
                    <Text style={secText}>Salir</Text>
                  </View>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Pressable
                onPress={g.flip}
                disabled={flipping}
                style={{ opacity: flipping ? 0.6 : 1 }}
              >
                <LinearGradient
                  colors={[c.primary, c.primaryDeep]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.6 }}
                  style={ctaStyle}
                >
                  <Sparkles size={20} color="#FFFFFF" />
                  <Text style={ctaText}>
                    {flipping ? "Lanzando…" : g.started ? "Siguiente lanzamiento" : "Lanzar moneda"}
                  </Text>
                </LinearGradient>
              </Pressable>
              {!g.started && (
                <Pressable onPress={g.flipMany} style={{ alignItems: "center", paddingTop: 2 }}>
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
const secStyle = {
  height: 48,
  borderRadius: 999,
  flexDirection: "row" as const,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  gap: 8,
  backgroundColor: c.surface,
  borderWidth: 1,
  borderColor: c.border,
};
const secText = { fontFamily: font.bodySemibold, fontSize: 13, color: c.textMuted };
