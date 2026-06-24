import type { JSX } from "react";
import { View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";

import { c, font } from "@/lib/theme";

const SIZE = 300;
const cx = SIZE / 2;
const cy = SIZE / 2;
const bezelR = 146;
const segR = 132;
const labelR = 86;

// Colores de los 8 segmentos (del diseño). Para otros conteos, se ciclan.
const SEG_COLORS = [
  c.primary,
  c.gold,
  c.coral,
  c.teal,
  c.pink,
  c.goldDeep,
  c.primaryDeep,
  c.coral,
];
const DARK_TEXT_ON = new Set<string>([c.gold, c.teal]);

const polar = (deg: number, r: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

type Props = { rotation: SharedValue<number>; names: string[] };

export function Wheel({ rotation, names }: Props): JSX.Element {
  const count = names.length;
  const seg = 360 / count;

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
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
            const fill = DARK_TEXT_ON.has(SEG_COLORS[i % SEG_COLORS.length]) ? "#241B45" : "#FFFFFF";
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
  );
}
