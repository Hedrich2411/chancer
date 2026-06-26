import { type JSX, useMemo } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Path, RadialGradient, Stop, Text as SvgText } from "react-native-svg";

import { c, font } from "@/lib/theme";

const SIZE = 300;
const cx = SIZE / 2;
const cy = SIZE / 2;
const bezelR = 146;
const segR = 132;
const labelR = 86;

// Colores de los 8 segmentos (del diseño). Para otros conteos, se ciclan.
const SEG_COLORS = [c.primary, c.gold, c.coral, c.teal, c.pink, c.goldDeep, c.primaryDeep, c.coral];
const DARK_TEXT_ON = new Set<string>([c.gold, c.teal]);

const polar = (deg: number, r: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

// Ángulo (en grados) del punto (x,y) respecto al centro de la rueda. Worklet: corre en el gesto.
const angleAt = (x: number, y: number): number => {
  "worklet";
  return (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
};

type Props = {
  rotation: SharedValue<number>;
  names: string[];
  onSpin: (turns?: number) => void;
  spinning: boolean;
};

export function Wheel({ rotation, names, onSpin, spinning }: Props): JSX.Element {
  const count = names.length;
  const seg = 360 / count;

  const prevAngle = useSharedValue(0);

  // Arrastrar/flickear la rueda para girarla. Solo activa con movimiento horizontal
  // (failOffsetY) para no robarle el scroll vertical al ScrollView. Al soltar, la
  // lógica elige el ganador y la rueda aterriza ahí; la fuerza del flick = vueltas.
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!spinning)
        .activeOffsetX([-12, 12])
        .failOffsetY([-14, 14])
        .onBegin((e) => {
          prevAngle.set(angleAt(e.x, e.y));
        })
        .onUpdate((e) => {
          const a = angleAt(e.x, e.y);
          let d = a - prevAngle.get();
          if (d > 180) d -= 360;
          if (d < -180) d += 360;
          rotation.set(rotation.get() + d); // la rueda sigue al dedo
          prevAngle.set(a);
        })
        .onEnd((e) => {
          const speed = Math.sqrt(e.velocityX * e.velocityX + e.velocityY * e.velocityY);
          const turns = Math.min(8, Math.max(3, 3 + speed / 500));
          runOnJS(onSpin)(turns);
        }),
    [spinning, onSpin, rotation, prevAngle]
  );

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View style={{ width: SIZE, height: SIZE }}>
        {/* Bisel estático (rim) */}
        <Svg width={SIZE} height={SIZE} style={{ position: "absolute" }}>
          <Circle cx={cx} cy={cy} r={bezelR} fill={c.bg2} stroke={c.gold} strokeWidth={3} />
        </Svg>

        {/* Segmentos + etiquetas (rotan) */}
        <Animated.View style={[{ position: "absolute", width: SIZE, height: SIZE }, spinStyle]}>
          <Svg width={SIZE} height={SIZE}>
            {names.map((_, i) => {
              const start = i * seg;
              const end = (i + 1) * seg;
              const [x1, y1] = polar(start, segR);
              const [x2, y2] = polar(end, segR);
              const large = seg > 180 ? 1 : 0;
              const d = `M${cx} ${cy} L${x1} ${y1} A${segR} ${segR} 0 ${large} 1 ${x2} ${y2} Z`;
              return <Path key={i} d={d} fill={SEG_COLORS[i % SEG_COLORS.length]} />;
            })}
            {names.map((name, i) => {
              const theta = i * seg + seg / 2;
              const [lx, ly] = polar(theta, labelR);
              let rot = theta - 90;
              if (theta > 180) rot += 180;
              const fill = DARK_TEXT_ON.has(SEG_COLORS[i % SEG_COLORS.length])
                ? "#241B45"
                : "#FFFFFF";
              return (
                <SvgText
                  key={i}
                  x={lx}
                  y={ly}
                  fill={fill}
                  fontFamily={font.displayBold}
                  fontSize={13}
                  fontWeight="700"
                  textAnchor="middle"
                  transform={`rotate(${rot}, ${lx}, ${ly})`}
                >
                  {name}
                </SvgText>
              );
            })}
          </Svg>
        </Animated.View>

        {/* Gloss + hub + puntero (estáticos) */}
        <Svg width={SIZE} height={SIZE} style={{ position: "absolute" }} pointerEvents="none">
          <Defs>
            <RadialGradient id="dome" cx="50%" cy="42%" r="60%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.18} />
              <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="1" stopColor="#000000" stopOpacity={0.35} />
            </RadialGradient>
          </Defs>
          <Circle cx={cx} cy={cy} r={segR} fill="url(#dome)" />
          <Circle cx={cx} cy={cy} r={30} fill={c.gold} stroke="#FFFFFF" strokeWidth={1.5} />
          <Circle cx={cx} cy={cy} r={20} fill={c.bg2} stroke={c.border} strokeWidth={1} />
          <Circle cx={cx} cy={cy} r={6} fill={c.gold} />
          <Path
            d={`M${cx - 13} ${cy - bezelR - 6} L${cx + 13} ${cy - bezelR - 6} L${cx} ${cy - bezelR + 16} Z`}
            fill={c.gold}
            stroke="#FFFFFF"
            strokeWidth={1}
          />
        </Svg>
      </View>
    </GestureDetector>
  );
}
