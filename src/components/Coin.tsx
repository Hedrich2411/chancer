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

// Moneda dorada que gira (squash vertical + parpadeo de cara) y aterriza en `side`.
export function Coin({
  side,
  flipping,
  size = 170,
}: {
  side: CoinSide;
  flipping: boolean;
  size?: number;
}): JSX.Element {
  // Cara que parpadea solo mientras gira; asentado muestra la cara real (derivada).
  const [flickerFace, setFlickerFace] = useState<CoinSide>(side);
  const face = flipping ? flickerFace : side;
  const scaleY = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (flipping) {
      scaleY.value = withRepeat(
        withSequence(
          withTiming(0.12, { duration: 130, easing: Easing.in(Easing.quad) }),
          withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) })
        ),
        -1,
        false
      );
      translateY.value = withRepeat(
        withSequence(
          withTiming(-26, { duration: 130, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 130, easing: Easing.in(Easing.quad) })
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(scaleY);
      cancelAnimation(translateY);
      scaleY.value = withSpring(1, { damping: 7, stiffness: 150 });
      translateY.value = withSpring(0, { damping: 8 });
    }
  }, [flipping, scaleY, translateY]);

  // Parpadeo entre caras mientras gira (setState async, no en el cuerpo del effect).
  useEffect(() => {
    if (!flipping) return;
    const id = setInterval(() => setFlickerFace((f) => (f === "cruz" ? "sello" : "cruz")), 120);
    return () => clearInterval(id);
  }, [flipping]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scaleY: scaleY.value }],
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
