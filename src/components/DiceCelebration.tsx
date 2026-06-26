import { LinearGradient } from "expo-linear-gradient";
import { type JSX, useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Burst } from "@/components/celebrate";
import { c, font } from "@/lib/theme";

// Celebración no intrusiva de una tirada especial: estallido de marca + un badge
// que aparece (spring) y se desvanece solo. Se monta con `key` por tirada para repetir.
export function DiceCelebration({
  type,
  count,
}: {
  type: "max" | "same";
  count: number;
}): JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(
      withSequence(
        withSpring(1, { damping: 10, stiffness: 170 }),
        withDelay(950, withTiming(0, { duration: 480 }))
      )
    );
  }, [t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ scale: 0.5 + t.value * 0.5 }],
  }));

  const label = type === "max" ? "¡MÁXIMO!" : count >= 3 ? "¡TRIPLES!" : "¡DOBLES!";
  const grad: readonly [string, string] =
    type === "max" ? ["#FFE08A", c.goldDeep] : [c.coral, c.pink];
  const textColor = type === "max" ? "#3A2A0E" : "#FFFFFF";

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
    >
      <Burst />
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          alignItems: "center",
          paddingTop: 14,
        }}
      >
        <Animated.View style={style}>
          <LinearGradient
            colors={grad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.6 }}
            style={{
              paddingHorizontal: 18,
              paddingVertical: 9,
              borderRadius: 999,
              shadowColor: type === "max" ? c.gold : c.coral,
              shadowOpacity: 0.5,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontFamily: font.displayBold,
                fontSize: 17,
                color: textColor,
                letterSpacing: 0.5,
              }}
            >
              {label}
            </Text>
          </LinearGradient>
        </Animated.View>
      </View>
    </View>
  );
}
