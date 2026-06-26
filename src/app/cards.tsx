import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Crown,
  Flame,
  Hand,
  House,
  Layers,
  Pencil,
  RefreshCw,
  Sparkles,
  Spade,
} from "lucide-react-native";
import { type JSX, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Directions, Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Chip, Switch } from "heroui-native";

import { CardBack, FlipCard, MiniCard } from "@/components/PlayingCard";
import { ParticipantsSheet } from "@/components/ParticipantsSheet";
import { ShareButton } from "@/components/ShareButton";
import { CircleButton, Glow, PillButton } from "@/components/ui";
import { type CardsMode, useCardsGame } from "@/hooks/useCardsGame";
import { useParticipants } from "@/hooks/useParticipants";
import { cardName } from "@/lib/cards";
import { c, font } from "@/lib/theme";

const MODES: { key: CardsMode; label: string; desc: string }[] = [
  { key: "una", label: "Una carta", desc: "Roba una carta del mazo." },
  {
    key: "mayor",
    label: "Mayor gana",
    desc: "Cada jugador roba 1 carta. Gana la más alta (A › K › Q › J…).",
  },
  { key: "varias", label: "Varias", desc: "Roba 5 cartas seguidas del mazo." },
];

const DARK = "#1A0C10"; // texto sobre fichas/CTA de color

export default function CardsScreen(): JSX.Element {
  const router = useRouter();
  // Mismo sistema de participantes que la ruleta (sin duplicados, hoja para editar).
  const { participants, add, removeAt, clear } = useParticipants(["Mía", "Jon"]);
  const g = useCardsGame(participants.length);
  const shotRef = useRef<View>(null);
  const [editing, setEditing] = useState(false);

  const done = g.state === "done";
  const revealing = g.state === "revealing";
  const canDraw = g.mode !== "mayor" || participants.length >= 2;

  // Tocar o deslizar el mazo roba; el reparto lo decide el mazo barajado.
  const drawGesture = useMemo(
    () =>
      Gesture.Race(
        Gesture.Tap().onEnd((_e, ok) => {
          if (ok && canDraw) runOnJS(g.draw)();
        }),
        Gesture.Fling()
          .direction(Directions.UP)
          .onStart(() => {
            if (canDraw) runOnJS(g.draw)();
          })
      ),
    [g.draw, canDraw]
  );

  const modeDesc = MODES.find((m) => m.key === g.mode)?.desc ?? "";

  const winnerCard = g.winner !== null ? g.drawn[g.winner] : null;
  // Duelo de 2 cartas (mayor gana, 2 jugadores) → revelado estilo "VS" del diseño.
  const twoCardVs = done && g.mode === "mayor" && g.drawn.length === 2 && g.winner !== null;
  const loserCard = twoCardVs ? g.drawn[1 - g.winner!] : null;
  const doneTitle =
    g.mode === "mayor" && g.winner !== null
      ? `¡${participants[g.winner]} se lleva la baza!`
      : g.drawn.length === 1
        ? `Salió ${cardName(g.drawn[0])}`
        : `Robaste ${g.drawn.length} cartas`;
  const shareText = winnerCard
    ? `🃏 ${participants[g.winner!]} gana con ${cardName(winnerCard)} · Sortéalo`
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
        contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 16, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header: back (chrome) + baraja */}
        <View className="flex-row items-center justify-between">
          <CircleButton Icon={ChevronLeft} color={c.text} onPress={() => router.back()} />
          <View
            className="flex-row items-center gap-1.5 rounded-full border py-1.5 pl-2.5 pr-3"
            style={{ backgroundColor: "#FFCB571F", borderColor: "#FFCB5757" }}
          >
            <Spade size={12} color={c.gold} fill={c.gold} />
            <Text style={{ fontFamily: font.bodySemibold, fontSize: 11, color: c.gold }}>
              Baraja francesa · {g.deckCount}
            </Text>
          </View>
        </View>

        {/* Hero */}
        <View className="gap-1.5">
          {done && winnerCard ? (
            <View
              className="flex-row items-center gap-2 self-start rounded-full border py-[5px] px-3"
              style={{ backgroundColor: "#FF6B7A26", borderColor: c.coral }}
            >
              <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.coral }} />
              <Text style={{ fontFamily: font.bodyBold, fontSize: 10, letterSpacing: 2, color: c.coral }}>
                GANADOR · ¡CARTA ALTA!
              </Text>
            </View>
          ) : (
            !done && (
              <View
                className="flex-row items-center gap-1.5 self-start rounded-full py-1 px-2.5"
                style={{ backgroundColor: "#FFCB571F" }}
              >
                <Sparkles size={10} color={c.gold} />
                <Text style={{ fontFamily: font.bodyBold, fontSize: 10, letterSpacing: 1.2, color: c.gold }}>
                  JUEGO RÁPIDO · BARAJA COMPLETA
                </Text>
              </View>
            )
          )}
          <Text style={{ fontFamily: font.displayBold, fontSize: 30, lineHeight: 33, color: c.text }}>
            {done ? doneTitle : "Roba una carta"}
          </Text>
          <Text style={{ fontFamily: font.body, fontSize: 14, color: c.textMuted }}>
            {loserCard && winnerCard
              ? `${cardName(winnerCard)} le gana al ${cardName(loserCard)}.`
              : done && winnerCard
                ? `${cardName(winnerCard)} es la más alta.`
                : "La suerte está en el mazo."}
          </Text>
        </View>

        {/* Captura: mesa + marcador */}
        <View ref={shotRef} collapsable={false} className="gap-3.5" style={{ backgroundColor: c.bg }}>
          {/* Stage */}
          <View className="min-h-[220px] items-center justify-center">
            <Glow color={c.gold} size={280} left={45} top={-10} opacity={0.4} />
            {done ? (
              twoCardVs ? (
                <View className="items-center justify-center">
                  <View className="flex-row items-center justify-center" style={{ gap: 58 }}>
                    {[0, 1].map((i) => {
                      const card = g.drawn[i];
                      const isWin = g.winner === i;
                      return (
                        <View
                          key={`vs-card-${i}`}
                          style={{ transform: [{ rotate: i === 0 ? "-6deg" : "6deg" }], zIndex: isWin ? 2 : 1 }}
                        >
                          <FlipCard card={card} size={124} highlight={isWin} delay={i * 120} />
                          {isWin && (
                            <View className="absolute left-0 right-0 items-center" style={{ top: -13, zIndex: 3 }}>
                              <View
                                className="h-[26px] w-11 items-center justify-center rounded-full"
                                style={{
                                  backgroundColor: c.gold,
                                  shadowColor: c.gold,
                                  shadowOpacity: 0.55,
                                  shadowRadius: 12,
                                  shadowOffset: { width: 0, height: 4 },
                                }}
                              >
                                <Crown size={16} color="#3D2A05" />
                              </View>
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                  {/* VS centrado en el hueco entre las cartas */}
                  <View
                    pointerEvents="none"
                    className="absolute items-center justify-center"
                    style={{ left: 0, right: 0, top: 0, bottom: 0, zIndex: 30 }}
                  >
                    <View
                      className="h-12 w-12 items-center justify-center rounded-full"
                      style={{
                        borderWidth: 1.5,
                        borderColor: c.gold,
                        backgroundColor: "#0E0B1E",
                        zIndex: 30,
                        elevation: 20,
                        shadowColor: "#000000",
                        shadowOpacity: 0.5,
                        shadowRadius: 6,
                      }}
                    >
                      <Text style={{ fontFamily: font.displayBold, fontSize: 18, color: c.text }}>VS</Text>
                    </View>
                  </View>
                  <Sparkles size={18} color={c.pink} className="absolute" style={{ left: -8, top: 4, zIndex: 5 }} />
                  <Sparkles size={16} color={c.teal} className="absolute" style={{ right: -6, top: -4, zIndex: 5 }} />
                </View>
              ) : (
                <View className="flex-row flex-wrap justify-center gap-3">
                  {g.drawn.map((card, i) => {
                    const isWin = g.winner === i;
                    return (
                      <View key={`${card.id}-${i}`} className="items-center">
                        {isWin && (
                          <View
                            className="h-6 w-10 items-center justify-center rounded-full"
                            style={{ marginBottom: -12, zIndex: 1, backgroundColor: c.gold }}
                          >
                            <Crown size={15} color="#3D2A05" />
                          </View>
                        )}
                        <FlipCard card={card} size={cardSize} highlight={isWin} delay={i * 120} />
                      </View>
                    );
                  })}
                </View>
              )
            ) : (
              <GestureDetector gesture={drawGesture}>
                <View className="h-[218px] w-[170px] items-center justify-center">
                  <View className="absolute" style={{ transform: [{ rotate: "-7deg" }, { translateX: -16 }] }}>
                    <CardBack size={146} />
                  </View>
                  <View className="absolute" style={{ transform: [{ rotate: "5deg" }, { translateX: 14 }] }}>
                    <CardBack size={146} />
                  </View>
                  <View style={{ transform: [{ rotate: "-1deg" }] }}>
                    <CardBack size={150} />
                  </View>
                  <View
                    className="absolute flex-row items-center gap-1.5 rounded-full border py-1.5 px-3"
                    style={{ top: -8, right: -6, backgroundColor: "#0E0B1ECC", borderColor: c.border }}
                  >
                    <Layers size={12} color={c.gold} />
                    <Text style={{ fontFamily: font.bodySemibold, fontSize: 11, color: c.text }}>
                      Quedan {g.deckCount}
                    </Text>
                  </View>
                  <Sparkles size={18} color={c.gold} className="absolute" style={{ left: -6, top: 36 }} />
                  <Sparkles size={14} color={c.coral} className="absolute" style={{ right: -4, bottom: 24 }} />
                </View>
              </GestureDetector>
            )}
          </View>

          {/* Score (modo mayor, ya empezó) */}
          {g.mode === "mayor" && g.started && (
            <View
              className="gap-2 rounded-[18px] border p-3"
              style={{ borderColor: c.border, backgroundColor: c.surface }}
            >
              {participants.map((name, i) => {
                const isWin = done && g.winner === i;
                const card = g.drawn[i];
                return (
                  <View
                    key={name}
                    className="flex-row items-center gap-2.5 rounded-[12px] py-1.5 px-2"
                    style={{
                      borderWidth: isWin ? 1 : 0,
                      borderColor: c.gold,
                      backgroundColor: isWin ? "#FFCB5722" : "transparent",
                    }}
                  >
                    <View
                      className="h-[30px] w-[30px] items-center justify-center rounded-full"
                      style={{ backgroundColor: g.colors[i % g.colors.length] }}
                    >
                      <Text style={{ fontFamily: font.displayBold, fontSize: 13, color: DARK }}>{name[0]}</Text>
                    </View>
                    <View className="flex-1">
                      <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: c.text }}>{name}</Text>
                      <Text style={{ fontFamily: font.body, fontSize: 10, color: c.textMuted }}>
                        {card ? cardName(card) : "Lista para robar"}
                      </Text>
                    </View>
                    <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: isWin ? c.gold : c.textMuted }}>
                      {g.scores[i] ?? 0}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {!done && (
          <View className="flex-row items-center justify-center gap-1.5">
            <Hand size={13} color={c.textDim} />
            <Text style={{ fontFamily: font.body, fontSize: 12, color: c.textDim }}>
              {canDraw ? "Toca el mazo para robar" : "Añade al menos 2 jugadores"}
            </Text>
          </View>
        )}

        {/* Setup (antes de empezar) */}
        {!g.started && (
          <>
            {/* Modo */}
            <View className="gap-2">
              <View
                className="flex-row gap-1 rounded-full border p-[5px]"
                style={{ borderColor: c.border, backgroundColor: c.surface }}
              >
                {MODES.map((m) => {
                  const sel = g.mode === m.key;
                  return (
                    <Pressable
                      key={m.key}
                      onPress={() => g.chooseMode(m.key)}
                      className="h-[34px] flex-1 flex-row items-center justify-center gap-1.5 rounded-full"
                      style={{ backgroundColor: sel ? c.coral : "transparent" }}
                    >
                      {sel && <Flame size={13} color={DARK} />}
                      <Text style={{ fontFamily: font.bodySemibold, fontSize: 12, color: sel ? DARK : c.textMuted }}>
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={{ fontFamily: font.body, fontSize: 12, color: c.textDim }}>{modeDesc}</Text>
            </View>

            {/* Jugadores (modo mayor) — mismo editor que la ruleta */}
            {g.mode === "mayor" && (
              <View className="gap-2">
                <View className="flex-row items-center justify-between">
                  <Text style={{ fontFamily: font.displayBold, fontSize: 15, color: c.text }}>Jugadores</Text>
                  <Pressable
                    onPress={() => setEditing(true)}
                    className="flex-row items-center gap-1.5 rounded-full border py-1.5 pl-2.5 pr-3"
                    style={{ borderColor: c.border, backgroundColor: c.surface2 }}
                  >
                    <Pencil size={13} color={c.primary} />
                    <Text style={{ fontFamily: font.bodySemibold, fontSize: 12, color: c.text }}>Editar</Text>
                  </Pressable>
                </View>
                <View className="flex-row flex-wrap gap-2">
                  {participants.map((name, i) => (
                    <Chip key={name} variant="secondary">
                      <View
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: g.colors[i % g.colors.length] }}
                      />
                      <Chip.Label>{name}</Chip.Label>
                    </Chip>
                  ))}
                </View>
              </View>
            )}

            {/* Reincluir cartas (mazo siempre completo) */}
            <View
              className="flex-row items-center justify-between gap-3 rounded-[14px] border py-2.5 px-3"
              style={{ borderColor: c.border, backgroundColor: c.surface }}
            >
              <Text style={{ flex: 1, fontFamily: font.bodySemibold, fontSize: 12, color: c.text }}>
                Reincluir cartas (mazo siempre completo)
              </Text>
              <Switch isSelected={g.reshuffle} onSelectedChange={g.toggleReshuffle} />
            </View>
          </>
        )}

        {/* Historial */}
        {g.started && g.history.length > 0 && (
          <View className="gap-2">
            <Text style={{ fontFamily: font.bodyBold, fontSize: 11, letterSpacing: 2, color: c.textMuted }}>
              BARAJA · {g.deckCount} RESTANTES
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {g.history.slice(0, 7).map((card, i) => (
                <MiniCard key={`${card.id}-${i}`} card={card} />
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        <View className="gap-2.5 pt-0.5">
          {done ? (
            <>
              <Pressable onPress={g.draw} disabled={!canDraw}>
                <View className="h-14 flex-row items-center justify-center gap-2.5 rounded-full" style={ctaCoral}>
                  <RefreshCw size={20} color={DARK} />
                  <Text style={[ctaText, { color: DARK }]}>Robar otra ronda</Text>
                </View>
              </Pressable>
              <View className="flex-row gap-2.5">
                <ShareButton targetRef={shotRef} message={shareText} style={{ flex: 1 }} />
                <PillButton
                  label="Cambiar modo"
                  Icon={House}
                  variant="secondary"
                  onPress={() => g.reset()}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : (
            <Pressable
              onPress={g.draw}
              disabled={revealing || !canDraw}
              style={{ opacity: revealing || !canDraw ? 0.6 : 1 }}
            >
              <View className="h-14 flex-row items-center justify-center gap-2.5 rounded-full" style={ctaCoral}>
                <Hand size={20} color={DARK} />
                <Text style={[ctaText, { color: DARK }]}>{revealing ? "Robando…" : "Robar carta"}</Text>
              </View>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <ParticipantsSheet
        isOpen={editing}
        onOpenChange={setEditing}
        participants={participants}
        colors={g.colors}
        onAdd={add}
        onRemoveAt={removeAt}
        onClear={clear}
        subtitle={`${participants.length} jugadores · mínimo 2`}
      />
    </SafeAreaView>
  );
}

// Color + sombra del CTA coral (lo demás es layout en className).
const ctaCoral = {
  backgroundColor: c.coral,
  shadowColor: c.coral,
  shadowOpacity: 0.4,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 10 },
  elevation: 8,
};
const ctaText = { fontFamily: font.displayBold, fontSize: 17 };
