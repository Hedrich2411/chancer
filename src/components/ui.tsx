import type { LucideIcon } from "lucide-react-native";
import type { JSX } from "react";
import { Pressable } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

// Glow suave (gradiente radial), sin librería de blur. SVG → se queda como código.
export function Glow({
  color,
  size,
  left,
  top,
  opacity = 0.5,
}: {
  color: string;
  size: number;
  left: number;
  top: number;
  opacity?: number;
}): JSX.Element {
  return (
    <Svg width={size} height={size} style={{ position: "absolute", left, top }} pointerEvents="none">
      <Defs>
        <RadialGradient id="g" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#g)" />
    </Svg>
  );
}

// Botón circular con icono (back, settings, history…). size es dinámico → inline.
export function CircleButton({
  Icon,
  color,
  size = 42,
  onPress,
}: {
  Icon: LucideIcon;
  color: string;
  size?: number;
  onPress?: () => void;
}): JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      className="items-center justify-center rounded-full border border-sorteo-border bg-sorteo-surface"
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.48} color={color} />
    </Pressable>
  );
}
