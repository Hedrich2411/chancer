import { LinearGradient } from "expo-linear-gradient";
import { Crown } from "lucide-react-native";
import { type JSX, useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import type { CoinSide } from "@/hooks/useCoinGame";
import { font } from "@/lib/theme";

const FACE = "#3D2A05";

// Moneda dorada: al lanzar sale disparada en un arco (toss) girando (squash) y aterriza
// en `side`. La cara parpadea solo mientras gira; asentada muestra la cara real.
export function Coin({
  side,
  flipping,
  size = 170,
  durationMs = 1050,
}: {
  side: CoinSide;
  flipping: boolean;
  size?: number;
  durationMs?: number;
}): JSX.Element {
  const [flickerFace, setFlickerFace] = useState<CoinSide>(side);
  const face = flipping ? flickerFace : side;
  const scaleY = useSharedValue(1);
  const lift = useSharedValue(0);
  const tiltZ = useSharedValue(0);

  useEffect(() => {
    if (flipping) {
      const up = Math.round(durationMs * 0.42);
      const down = durationMs - up;
      // Un solo arco: sube alto y vuelve. Da la sensación de moneda lanzada al aire.
      lift.value = withSequence(
        withTiming(-size * 0.55, { duration: up, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: down, easing: Easing.in(Easing.quad) })
      );
      // Squash vertical rápido = giro de la moneda (la cara cambia cuando está "de canto").
      scaleY.value = withRepeat(
        withSequence(
          withTiming(0.1, { duration: 110, easing: Easing.in(Easing.quad) }),
          withTiming(1, { duration: 110, easing: Easing.out(Easing.quad) })
        ),
        -1,
        false
      );
      tiltZ.value = withRepeat(
        withSequence(withTiming(-7, { duration: 150 }), withTiming(7, { duration: 150 })),
        -1,
        true
      );
    } else {
      cancelAnimation(scaleY);
      cancelAnimation(lift);
      cancelAnimation(tiltZ);
      lift.value = withSpring(0, { damping: 8, stiffness: 150 });
      scaleY.value = withSpring(1, { damping: 7, stiffness: 150 });
      tiltZ.value = withSpring(0, { damping: 8 });
    }
  }, [flipping, durationMs, size, scaleY, lift, tiltZ]);

  // Parpadeo entre caras mientras gira (setState async, no en el cuerpo del effect).
  useEffect(() => {
    if (!flipping) return;
    const id = setInterval(() => setFlickerFace((f) => (f === "cruz" ? "sello" : "cruz")), 110);
    return () => clearInterval(id);
  }, [flipping]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: lift.value },
      { rotate: `${tiltZ.value}deg` },
      { scaleY: scaleY.value },
    ],
  }));

  const ring = (scale: number, color: string, w: number) => (
    <View
      style={{
        position: "absolute",
        width: size * scale,
        height: size * scale,
        borderRadius: size,
        borderWidth: w,
        borderColor: color,
      }}
    />
  );

  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <LinearGradient
        colors={["#FFCB57", "#F2A33C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.6, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: "#FFE6A3",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {ring(0.87, "#A86A1066", 1.5)}
        {ring(0.81, "#FFE6A380", 1)}
        {face === "cruz" ? (
          <Text
            style={{
              fontFamily: font.displayBold,
              fontSize: size * 0.46,
              lineHeight: size * 0.5,
              color: FACE,
            }}
          >
            ✕
          </Text>
        ) : (
          <Crown size={size * 0.4} color={FACE} />
        )}
      </LinearGradient>
    </Animated.View>
  );
}
