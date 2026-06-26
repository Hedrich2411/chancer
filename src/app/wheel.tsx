import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronLeft, Hand, Pencil, RotateCw, Settings, Users } from "lucide-react-native";
import { type JSX, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ParticipantsSheet } from "@/components/ParticipantsSheet";
import { CircleButton, Glow } from "@/components/ui";
import { Wheel } from "@/components/Wheel";
import { WinnerDialog } from "@/components/WinnerDialog";
import { useParticipants } from "@/hooks/useParticipants";
import { useWheelGame } from "@/hooks/useWheelGame";
import { c, font } from "@/lib/theme";

const DOTS = [c.primary, c.gold, c.coral, c.teal, c.pink, c.goldDeep, c.primaryDeep, c.coral];

export default function WheelScreen(): JSX.Element {
  const router = useRouter();
  const { participants, add, removeAt, clear } = useParticipants();
  const { rotation, state, winner, spin, reset } = useWheelGame(participants.length);
  const [editing, setEditing] = useState(false);

  const spinning = state === "spinning";
  const canSpin = participants.length >= 2;

  // Editar la lista invalida el resultado actual → reseteamos la ruleta.
  const handleAdd = (name: string) => {
    const ok = add(name);
    if (ok) reset();
    return ok;
  };
  const handleRemove = (i: number) => {
    removeAt(i);
    reset();
  };
  const handleClear = () => {
    clear();
    reset();
  };
  // Modo eliminación: quita al ganador y deja la ruleta lista para el siguiente giro.
  const handleEliminate = () => {
    if (winner !== null) removeAt(winner);
    reset();
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow color={c.primary} size={360} left={-60} top={120} opacity={0.26} />
      <Glow color={c.pink} size={300} left={170} top={-40} opacity={0.2} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 16, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <CircleButton Icon={ChevronLeft} color={c.text} size={44} onPress={() => router.back()} />
          <Text className="text-sorteo-text" style={{ fontFamily: font.displayBold, fontSize: 22 }}>
            Ruleta
          </Text>
          <CircleButton Icon={Settings} color={c.text} size={44} />
        </View>

        {/* Wheel stage */}
        <View className="items-center justify-center" style={{ height: 338 }}>
          <Glow color={c.primary} size={320} left={15} top={9} opacity={0.4} />
          {participants.length > 0 ? (
            <Wheel
              rotation={rotation}
              names={participants}
              onSpin={spin}
              spinning={spinning || !canSpin}
            />
          ) : (
            <View className="items-center gap-3" style={{ paddingHorizontal: 24 }}>
              <View className="h-16 w-16 items-center justify-center rounded-full border border-sorteo-border bg-sorteo-surface">
                <Users size={26} color={c.textMuted} />
              </View>
              <Text
                className="text-sorteo-text"
                style={{ fontFamily: font.displayBold, fontSize: 17 }}
              >
                Sin participantes
              </Text>
              <Pressable onPress={() => setEditing(true)}>
                <Text
                  className="text-sorteo-primary"
                  style={{ fontFamily: font.bodySemibold, fontSize: 14 }}
                >
                  Añadir nombres
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Participants */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text
              className="text-sorteo-text"
              style={{ fontFamily: font.displayBold, fontSize: 15 }}
            >
              Participantes
            </Text>
            <Pressable
              onPress={() => setEditing(true)}
              className="flex-row items-center gap-1.5 rounded-full border border-sorteo-border bg-sorteo-surface2"
              style={{ paddingVertical: 6, paddingLeft: 10, paddingRight: 12 }}
            >
              <Pencil size={13} color={c.primary} />
              <Text
                className="text-sorteo-text"
                style={{ fontFamily: font.bodySemibold, fontSize: 12 }}
              >
                Editar
              </Text>
            </Pressable>
          </View>
          {participants.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {participants.map((name, i) => (
                <View
                  key={name}
                  className="flex-row items-center gap-1.5 rounded-full border border-sorteo-border bg-sorteo-surface2"
                  style={{ paddingVertical: 7, paddingLeft: 9, paddingRight: 12 }}
                >
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: DOTS[i % DOTS.length],
                    }}
                  />
                  <Text
                    className="text-sorteo-text"
                    style={{ fontFamily: font.bodySemibold, fontSize: 12 }}
                  >
                    {name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text className="text-sorteo-text-dim" style={{ fontFamily: font.body, fontSize: 13 }}>
              Aún no hay nadie. Toca “Editar” para añadir.
            </Text>
          )}
        </View>

        {/* Spin */}
        <View className="gap-3">
          <Pressable
            onPress={() => spin()}
            disabled={spinning || !canSpin}
            style={{ opacity: spinning || !canSpin ? 0.5 : 1 }}
          >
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
            {canSpin && <Hand size={14} color={c.textDim} />}
            <Text
              className="text-sorteo-text-muted"
              style={{ fontFamily: font.body, fontSize: 12 }}
            >
              {canSpin ? "o gira la ruleta con el dedo" : "Añade al menos 2 participantes"}
            </Text>
          </View>
        </View>
      </ScrollView>

      <ParticipantsSheet
        isOpen={editing}
        onOpenChange={setEditing}
        participants={participants}
        colors={DOTS}
        onAdd={handleAdd}
        onRemoveAt={handleRemove}
        onClear={handleClear}
      />

      <WinnerDialog
        isOpen={state === "done"}
        onOpenChange={(open) => {
          if (!open) reset();
        }}
        winnerName={winner !== null ? (participants[winner] ?? null) : null}
        onEliminate={handleEliminate}
      />
    </SafeAreaView>
  );
}
