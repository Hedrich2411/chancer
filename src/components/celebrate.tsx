import type { JSX } from "react";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Polygon } from "react-native-svg";
import { Sparkles } from "lucide-react-native";

import { c } from "@/lib/theme";

// Piezas de la celebración del ganador. Estética de marca: dorado, glows, suave.

// ---------- Sunburst: rayos dorados girando lento detrás del trofeo ----------
const SB = 300;
const sbC = SB / 2;
const sbR = 168;
const RAYS = 16;
const polar = (deg: number, r: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [sbC + r * Math.cos(a), sbC + r * Math.sin(a)];
};

export function Sunburst(): JSX.Element {
  const rot = useSharedValue(0);
  useEffect(() => {
    rot.set(withRepeat(withTiming(360, { duration: 18000, easing: Easing.linear }), -1, false));
  }, [rot]);

  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));

  const rays = Array.from({ length: RAYS }, (_, i) => {
    const a = (i / RAYS) * 360;
    const w = i % 2 === 0 ? 5 : 2.5;
    const [x0, y0] = polar(a - w, sbR);
    const [x1, y1] = polar(a + w, sbR);
    return { points: `${sbC},${sbC} ${x0},${y0} ${x1},${y1}`, opacity: i % 2 === 0 ? 0.12 : 0.06 };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: "50%",
          top: "50%",
          width: SB,
          height: SB,
          marginLeft: -sbC,
          marginTop: -sbC,
        },
        style,
      ]}
    >
      <Svg width={SB} height={SB}>
        {rays.map((r, i) => (
          <Polygon key={i} points={r.points} fill={c.gold} opacity={r.opacity} />
        ))}
      </Svg>
    </Animated.View>
  );
}

// ---------- Burst: estallido radial de puntos al aparecer ----------
const BURST_COLORS = [c.gold, c.coral, c.pink, c.teal, c.primary];
const BURST = 18;

function BurstDot({ i }: { i: number }): JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(140, withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })));
  }, [t]);

  const ang = (i / BURST) * Math.PI * 2;
  const dist = 60 + (i % 3) * 20;
  const dx = Math.cos(ang) * dist;
  const dy = Math.sin(ang) * dist;
  const dot = 6 + (i % 3) * 2;
  const color = BURST_COLORS[i % BURST_COLORS.length];

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx * t.value },
      { translateY: dy * t.value },
      { scale: 1 - t.value * 0.5 },
    ],
    opacity: 1 - t.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: -dot / 2,
          top: -dot / 2,
          width: dot,
          height: dot,
          borderRadius: dot / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function Burst(): JSX.Element {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View style={{ width: 0, height: 0 }}>
        {Array.from({ length: BURST }, (_, i) => (
          <BurstDot key={i} i={i} />
        ))}
      </View>
    </View>
  );
}

// ---------- Twinkle: destello que titila en una posición fija ----------
export function Twinkle({
  x,
  y,
  size,
  delay,
}: {
  x: number;
  y: number;
  size: number;
  delay: number;
}): JSX.Element {
  const t = useSharedValue(0.2);
  useEffect(() => {
    t.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
            withTiming(0.2, { duration: 900, easing: Easing.inOut(Easing.quad) })
          ),
          -1,
          false
        )
      )
    );
  }, [t, delay]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ scale: 0.7 + t.value * 0.5 }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: x, top: y }, style]}>
      <Sparkles size={size} color={c.gold} fill={c.gold} />
    </Animated.View>
  );
}
