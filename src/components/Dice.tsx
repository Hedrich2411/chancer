import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { landThump } from "@/lib/haptics";
import { c } from "@/lib/theme";
import type { RollState } from "@/hooks/useDiceGame";

// Pips en grilla 3x3 normalizada (col, row).
const L = 0.27,
  M = 0.5,
  R = 0.73;
const PIPS: Record<number, [number, number][]> = {
  1: [[M, M]],
  2: [
    [L, L],
    [R, R],
  ],
  3: [
    [L, L],
    [M, M],
    [R, R],
  ],
  4: [
    [L, L],
    [R, L],
    [L, R],
    [R, R],
  ],
  5: [
    [L, L],
    [R, L],
    [M, M],
    [L, R],
    [R, R],
  ],
  6: [
    [L, L],
    [R, L],
    [L, M],
    [R, M],
    [L, R],
    [R, R],
  ],
};

// Tope del salto. Fija la altura del recuadro del dado (no depende de la intensidad)
// para que no haya saltos de layout, y deja justo ese hueco arriba para botar sin recortarse.
const HOP_MAX = 28;

type Props = {
  state: RollState;
  face: number;
  intensity: number;
  size?: number;
  tilt?: number; // inclinación base en reposo (grados)
};

export function Dice({ state, face, intensity, size = 104, tilt = 0 }: Props) {
  // Cara que parpadea solo mientras rueda; asentado/idle muestra la cara real (derivada).
  const [flickerFace, setFlickerFace] = useState(face);
  const displayFace = state === "rolling" ? flickerFace : face;

  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);

  const hop = 14 + intensity * 14; // 14..28: bote suave, sin volar muy alto
  const pip = size * 0.16;
  const corner = size * 0.24;

  useEffect(() => {
    if (state === "rolling") {
      translateY.value = withRepeat(
        withSequence(
          withTiming(-hop, { duration: 180, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) })
        ),
        -1,
        false
      );
      rotation.value = withRepeat(
        withSequence(withTiming(-14, { duration: 120 }), withTiming(14, { duration: 120 })),
        -1,
        true
      );
    } else if (state === "settled") {
      cancelAnimation(translateY);
      cancelAnimation(rotation);
      translateY.value = withSpring(0, { damping: 6, stiffness: 140 });
      rotation.value = withSpring(0, { damping: 8 });
      scaleY.value = withSequence(withTiming(0.7, { duration: 90 }), withSpring(1, { damping: 5 }));
      scaleX.value = withSequence(withTiming(1.3, { duration: 90 }), withSpring(1, { damping: 5 }));
      landThump();
    } else {
      cancelAnimation(translateY);
      cancelAnimation(rotation);
      translateY.value = withTiming(0);
      rotation.value = withTiming(0);
    }
  }, [state, hop, rotation, scaleX, scaleY, translateY]);

  // Flicker de caras mientras rueda; al asentar, `displayFace` cae a la cara real
  // (decidida por la lógica) sin un setState de reseteo.
  useEffect(() => {
    if (state !== "rolling") return;
    // ponytail: un intervalo JS basta para el flicker, no hace falta worklet
    const id = setInterval(() => setFlickerFace(1 + Math.floor(Math.random() * 6)), 70);
    return () => clearInterval(id);
  }, [state]);

  const dieStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { rotate: `${tilt + rotation.value}deg` },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
    ],
  }));

  const shadowScale = useDerivedValue(() => 1 - (Math.abs(translateY.value) / hop) * 0.45);
  const shadowStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shadowScale.value }, { scaleY: shadowScale.value }],
    opacity: 0.25 + shadowScale.value * 0.2,
  }));

  return (
    <View style={{ alignItems: "center", justifyContent: "flex-end", height: size + HOP_MAX + 28 }}>
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius: corner,
            backgroundColor: "#FFFFFF",
            borderWidth: 1,
            borderColor: "#FFFFFF",
            shadowColor: "#3A0A15",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.55,
            shadowRadius: 18,
            elevation: 12,
          },
          dieStyle,
        ]}
      >
        <LinearGradient
          colors={["#FFFFFF", "#EFEAFF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1, borderRadius: corner, overflow: "hidden" }}
        >
          {PIPS[displayFace].map(([nx, ny], i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                width: pip,
                height: pip,
                borderRadius: pip / 2,
                backgroundColor: c.coral,
                left: nx * size - pip / 2,
                top: ny * size - pip / 2,
              }}
            />
          ))}
        </LinearGradient>
      </Animated.View>
      {/* contacto en el suelo: se achica al subir, crece al bajar */}
      <Animated.View
        style={[
          {
            marginTop: 10,
            width: size * 0.78,
            height: 16,
            borderRadius: 999,
            backgroundColor: "#000000",
          },
          shadowStyle,
        ]}
      />
    </View>
  );
}
