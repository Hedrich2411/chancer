import { LinearGradient } from "expo-linear-gradient";
import { Dialog } from "heroui-native";
import { Trophy } from "lucide-react-native";
import { type JSX, useEffect, useRef } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Burst, Sunburst, Twinkle } from "@/components/celebrate";
import { ShareButton } from "@/components/ShareButton";
import { Glow, PillButton } from "@/components/ui";
import { c, font } from "@/lib/theme";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  winnerName: string | null;
  onEliminate: () => void;
};

// Trofeo que entra con un spring (rebote sutil).
function TrophyBadge(): JSX.Element {
  const s = useSharedValue(0);
  useEffect(() => {
    s.set(withDelay(80, withSpring(1, { damping: 9, stiffness: 150 })));
  }, [s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

  return (
    <Animated.View style={style}>
      <LinearGradient
        colors={["#FFE08A", c.goldDeep]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{
          width: 88,
          height: 88,
          borderRadius: 28,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: c.gold,
          shadowOpacity: 0.6,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 8 },
          elevation: 12,
        }}
      >
        <Trophy size={42} color="#3A2A0E" />
      </LinearGradient>
    </Animated.View>
  );
}

// Texto del ganador con entrada fade + subida.
function Reveal({ children }: { children: React.ReactNode }): JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(220, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })));
  }, [t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: (1 - t.value) * 12 }],
  }));
  return (
    <Animated.View style={[{ alignItems: "center", gap: 4 }, style]}>{children}</Animated.View>
  );
}

// Celebración del ganador (HeroUI Dialog). La tarjeta superior es lo que se captura
// al compartir; "Quitar y seguir" elimina al ganador y "Listo" cierra.
export function WinnerDialog({
  isOpen,
  onOpenChange,
  winnerName,
  onEliminate,
}: Props): JSX.Element {
  const shotRef = useRef<View>(null);
  const shareText = winnerName ? `🎡 ¡${winnerName} ganó la ruleta! · Sortéalo` : "Sortéalo";

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content
          style={{ width: 322, borderRadius: 28, overflow: "hidden", backgroundColor: c.bg2 }}
        >
          <View style={{ padding: 16, gap: 14 }}>
            {/* Tarjeta capturable (lo que se comparte) */}
            <View
              ref={shotRef}
              collapsable={false}
              style={{ borderRadius: 22, overflow: "hidden", backgroundColor: c.bg2 }}
            >
              <LinearGradient
                colors={["#241A40", "#130E29"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}
              />
              <Glow color={c.gold} size={260} left={15} top={-86} opacity={0.5} />

              <View
                style={{
                  paddingHorizontal: 22,
                  paddingTop: 22,
                  paddingBottom: 22,
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    height: 128,
                    alignSelf: "stretch",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Sunburst />
                  <Burst />
                  <Twinkle x={18} y={16} size={16} delay={200} />
                  <Twinkle x={206} y={28} size={13} delay={520} />
                  <Twinkle x={192} y={92} size={11} delay={820} />
                  <Twinkle x={30} y={90} size={10} delay={1040} />
                  <TrophyBadge />
                </View>

                <Reveal>
                  <Text
                    style={{
                      fontFamily: font.bodyBold,
                      fontSize: 11,
                      letterSpacing: 1.8,
                      color: c.gold,
                    }}
                  >
                    ¡TENEMOS GANADOR!
                  </Text>
                  <Dialog.Title
                    style={{
                      fontFamily: font.displayBold,
                      fontSize: 32,
                      color: c.text,
                      textAlign: "center",
                    }}
                  >
                    {winnerName ?? ""}
                  </Dialog.Title>
                </Reveal>
              </View>
            </View>

            {/* Acciones (fuera de la captura) */}
            <View style={{ gap: 10 }}>
              <ShareButton targetRef={shotRef} message={shareText} variant="secondary" />
              <PillButton label="Quitar y seguir" variant="secondary" onPress={onEliminate} />
              <PillButton label="Listo" variant="gold" onPress={() => onOpenChange(false)} />
            </View>
          </View>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}
