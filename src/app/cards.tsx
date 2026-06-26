import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  Crown,
  Hand,
  House,
  Layers,
  Plus,
  RefreshCw,
  X as XIcon,
} from "lucide-react-native";
import { type JSX, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CardBack, MiniCard, PlayingCard } from "@/components/PlayingCard";
import { ShareButton } from "@/components/ShareButton";
import { CircleButton, Glow } from "@/components/ui";
import { type CardsMode, useCardsGame } from "@/hooks/useCardsGame";
import { cardName } from "@/lib/cards";
import { c, font, radius } from "@/lib/theme";

const MODES: { key: CardsMode; label: string; desc: string }[] = [
  { key: "una", label: "Una carta", desc: "Roba una carta del mazo." },
  {
    key: "mayor",
    label: "Mayor gana",
    desc: "Cada jugador roba 1 carta. Gana la más alta (A › K › Q › J…).",
  },
  { key: "varias", label: "Varias", desc: "Roba 5 cartas seguidas del mazo." },
];

export default function CardsScreen(): JSX.Element {
  const router = useRouter();
  const g = useCardsGame();
  const shotRef = useRef<View>(null);

  const done = g.state === "done";
  const modeDesc = MODES.find((m) => m.key === g.mode)?.desc ?? "";

  const winnerCard = g.winner !== null ? g.drawn[g.winner] : null;
  const doneTitle =
    g.mode === "mayor" && g.winner !== null
      ? `¡${g.players[g.winner]} se lleva la baza!`
      : g.drawn.length === 1
        ? `Salió ${cardName(g.drawn[0])}`
        : `Robaste ${g.drawn.length} cartas`;
  const shareText = winnerCard
    ? `🃏 ${g.players[g.winner!]} gana con ${cardName(winnerCard)} · Sortéalo`
    : g.drawn[0]
      ? `🃏 Salió ${cardName(g.drawn[0])} · Sortéalo`
      : "Sortéalo";

  const cardSize = g.drawn.length <= 2 ? 132 : g.drawn.length <= 3 ? 104 : 78;

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow color={c.gold} size={360} left={-90} top={70} opacity={0.26} />
      <Glow color={c.coral} size={320} left={170} top={-40} opacity={0.24} />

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
              Cartas
            </Text>
            <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textDim }}>
              Roba una carta
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              borderRadius: 999,
              backgroundColor: "#FFCB571F",
              borderWidth: 1,
              borderColor: "#FFCB5757",
              paddingVertical: 6,
              paddingHorizontal: 10,
            }}
          >
            <Layers size={12} color={c.gold} />
            <Text style={{ fontFamily: font.bodySemibold, fontSize: 11, color: c.gold }}>
              {g.deckCount}
            </Text>
          </View>
        </View>

        {/* Intro */}
        <View style={{ gap: 4 }}>
          {done && (
            <Text
              style={{ fontFamily: font.displayBold, fontSize: 26, color: c.text, lineHeight: 30 }}
            >
              {doneTitle}
            </Text>
          )}
          <Text style={{ fontFamily: font.body, fontSize: 13, color: c.textMuted }}>
            {done && winnerCard
              ? `${cardName(winnerCard)} es la más alta.`
              : "La suerte está en el mazo."}
          </Text>
        </View>

        {/* Captura: mesa + marcador */}
        <View ref={shotRef} collapsable={false} style={{ gap: 14, backgroundColor: c.bg }}>
          {/* Stage */}
          <View style={{ minHeight: 210, alignItems: "center", justifyContent: "center" }}>
            <Glow color={c.gold} size={260} left={55} top={0} opacity={0.4} />
            {done ? (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 12,
                  justifyContent: "center",
                }}
              >
                {g.drawn.map((card, i) => {
                  const isWin = g.winner === i;
                  return (
                    <View key={card.id} style={{ alignItems: "center" }}>
                      {isWin && (
                        <View
                          style={{
                            width: 40,
                            height: 24,
                            borderRadius: 999,
                            backgroundColor: c.gold,
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: -12,
                            zIndex: 1,
                          }}
                        >
                          <Crown size={15} color="#3D2A05" />
                        </View>
                      )}
                      <PlayingCard card={card} size={cardSize} highlight={isWin} />
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={{ width: 150, height: 214 }}>
                <View
                  style={{
                    position: "absolute",
                    left: 14,
                    top: 6,
                    transform: [{ rotate: "-6deg" }],
                  }}
                >
                  <CardBack size={150} />
                </View>
                <View
                  style={{
                    position: "absolute",
                    left: 7,
                    top: 3,
                    transform: [{ rotate: "-3deg" }],
                  }}
                >
                  <CardBack size={150} />
                </View>
                <CardBack size={150} />
              </View>
            )}
          </View>

          {/* Score (modo mayor, ya empezó) */}
          {g.mode === "mayor" && g.started && (
            <View
              style={{
                gap: 8,
                borderRadius: radius.sm,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.border,
                padding: 12,
              }}
            >
              {g.players.map((name, i) => {
                const isWin = done && g.winner === i;
                const card = g.drawn[i];
                return (
                  <View
                    key={name}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      borderRadius: 12,
                      paddingVertical: 6,
                      paddingHorizontal: 8,
                      backgroundColor: isWin ? "#FFCB5722" : "transparent",
                      borderWidth: isWin ? 1 : 0,
                      borderColor: c.gold,
                    }}
                  >
                    <View
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 999,
                        backgroundColor: g.colors[i % g.colors.length],
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{ fontFamily: font.displayBold, fontSize: 13, color: "#1A0C10" }}
                      >
                        {name[0]}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>
                        {name}
                      </Text>
                      <Text style={{ fontFamily: font.body, fontSize: 10, color: c.textMuted }}>
                        {card ? cardName(card) : "Lista para robar"}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: font.displayBold,
                        fontSize: 20,
                        color: isWin ? c.gold : c.textMuted,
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

        {/* Setup (antes de empezar) */}
        {!g.started && (
          <>
            {/* Modo */}
            <View style={{ gap: 8 }}>
              <View
                style={{
                  flexDirection: "row",
                  gap: 4,
                  borderRadius: 999,
                  backgroundColor: c.surface,
                  borderWidth: 1,
                  borderColor: c.border,
                  padding: 5,
                }}
              >
                {MODES.map((m) => {
                  const sel = g.mode === m.key;
                  return (
                    <Pressable
                      key={m.key}
                      onPress={() => g.chooseMode(m.key)}
                      style={{
                        flex: 1,
                        height: 34,
                        borderRadius: 999,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: sel ? c.coral : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: font.bodySemibold,
                          fontSize: 12,
                          color: sel ? "#1A0C10" : c.textMuted,
                        }}
                      >
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={{ fontFamily: font.body, fontSize: 12, color: c.textDim }}>
                {modeDesc}
              </Text>
            </View>

            {/* Jugadores (modo mayor) */}
            {g.mode === "mayor" && (
              <View
                style={{
                  gap: 4,
                  borderRadius: radius.sm,
                  backgroundColor: c.surface,
                  borderWidth: 1,
                  borderColor: c.border,
                  padding: 6,
                }}
              >
                {g.players.map((name, i) => (
                  <View
                    key={name}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      paddingVertical: 8,
                      paddingHorizontal: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 999,
                        backgroundColor: g.colors[i % g.colors.length],
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{ fontFamily: font.displayBold, fontSize: 15, color: "#1A0C10" }}
                      >
                        {name[0]}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: font.bodySemibold, fontSize: 14, color: c.text }}>
                        {name}
                      </Text>
                      <Text style={{ fontFamily: font.body, fontSize: 11, color: c.textMuted }}>
                        Lista para robar
                      </Text>
                    </View>
                    {g.players.length > 2 && (
                      <Pressable
                        onPress={() => g.removePlayer(i)}
                        hitSlop={6}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 999,
                          backgroundColor: "#FF6B7A1F",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <XIcon size={13} color={c.coral} />
                      </Pressable>
                    )}
                  </View>
                ))}
                {g.players.length < 6 && (
                  <Pressable
                    onPress={g.addPlayer}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: c.border,
                      paddingVertical: 10,
                    }}
                  >
                    <Plus size={14} color={c.textMuted} />
                    <Text
                      style={{ fontFamily: font.bodySemibold, fontSize: 13, color: c.textMuted }}
                    >
                      Añadir jugador
                    </Text>
                  </Pressable>
                )}
              </View>
            )}

            {/* Reincluir cartas */}
            <Pressable
              onPress={g.toggleReshuffle}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: 14,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.border,
                paddingVertical: 10,
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ fontFamily: font.bodySemibold, fontSize: 12, color: c.text }}>
                Reincluir cartas (mazo siempre completo)
              </Text>
              <View
                style={{
                  width: 32,
                  height: 18,
                  borderRadius: 999,
                  padding: 2,
                  backgroundColor: g.reshuffle ? c.primary : c.border,
                  alignItems: g.reshuffle ? "flex-end" : "flex-start",
                }}
              >
                <View
                  style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: c.text }}
                />
              </View>
            </Pressable>
          </>
        )}

        {/* Historial */}
        {g.started && g.history.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: font.bodyBold,
                fontSize: 11,
                letterSpacing: 2,
                color: c.textMuted,
              }}
            >
              BARAJA · {g.deckCount} RESTANTES
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {g.history.slice(0, 7).map((card) => (
                <MiniCard key={card.id} card={card} />
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={{ gap: 10, paddingTop: 2 }}>
          {done ? (
            <>
              <Pressable onPress={g.draw}>
                <LinearGradient
                  colors={[c.coral, c.pink]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.6 }}
                  style={ctaStyle}
                >
                  <RefreshCw size={20} color="#1A0C10" />
                  <Text style={[ctaText, { color: "#1A0C10" }]}>Robar otra ronda</Text>
                </LinearGradient>
              </Pressable>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <ShareButton targetRef={shotRef} message={shareText} style={{ flex: 1 }} />
                <Pressable onPress={() => g.reset()} style={{ flex: 1 }}>
                  <View style={secStyle}>
                    <House size={16} color={c.textMuted} />
                    <Text style={secText}>Cambiar modo</Text>
                  </View>
                </Pressable>
              </View>
            </>
          ) : (
            <Pressable
              onPress={g.draw}
              disabled={g.state === "revealing"}
              style={{ opacity: g.state === "revealing" ? 0.6 : 1 }}
            >
              <LinearGradient
                colors={[c.coral, c.pink]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.6 }}
                style={ctaStyle}
              >
                <Hand size={20} color="#1A0C10" />
                <Text style={[ctaText, { color: "#1A0C10" }]}>
                  {g.state === "revealing" ? "Robando…" : "Robar carta"}
                </Text>
              </LinearGradient>
            </Pressable>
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
const ctaText = { fontFamily: font.displayBold, fontSize: 17 };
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
