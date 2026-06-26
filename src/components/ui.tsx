import { LinearGradient } from "expo-linear-gradient";
import { Button } from "heroui-native";
import type { LucideIcon } from "lucide-react-native";
import type { JSX } from "react";
import { Pressable, type StyleProp, Text, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { c, font } from "@/lib/theme";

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
    <Svg
      width={size}
      height={size}
      style={{ position: "absolute", left, top }}
      pointerEvents="none"
    >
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

// Botón píldora con el estilo del proyecto. `primary`/`gold` son gradientes,
// `secondary` es superficie con borde y `ghost` es transparente. Reemplaza a los
// botones de HeroUI para que respeten la paleta sorteo.
const PILL_GRADIENT: Record<"primary" | "gold", readonly [string, string]> = {
  primary: [c.primary, c.pink],
  gold: ["#FFE08A", c.goldDeep],
};

export function PillButton({
  label,
  onPress,
  Icon,
  variant = "primary",
  danger = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  Icon?: LucideIcon;
  variant?: "primary" | "gold" | "secondary" | "ghost";
  danger?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}): JSX.Element {
  // Gradiente (primary/gold): custom — HeroUI no hace degradados.
  if (variant === "primary" || variant === "gold") {
    const textColor = variant === "gold" ? "#3A2A0E" : "#FFFFFF";
    return (
      <Pressable onPress={onPress} disabled={disabled} style={[{ opacity: disabled ? 0.5 : 1 }, style]}>
        <LinearGradient
          colors={PILL_GRADIENT[variant]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.6 }}
          style={{
            height: 52,
            borderRadius: 999,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingHorizontal: 18,
            shadowColor: variant === "gold" ? c.gold : c.primary,
            shadowOpacity: 0.4,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          {Icon ? <Icon size={18} color={textColor} /> : null}
          <Text style={{ fontFamily: font.displayBold, fontSize: 16, color: textColor }}>{label}</Text>
        </LinearGradient>
      </Pressable>
    );
  }

  // secondary / ghost / danger → HeroUI Button (tematizado a la paleta sorteo).
  const heroVariant = danger ? "danger-soft" : variant === "ghost" ? "ghost" : "secondary";
  const iconColor = danger ? c.coral : variant === "ghost" ? c.primary : c.text;
  return (
    <Button
      variant={heroVariant}
      size="lg"
      onPress={onPress}
      isDisabled={disabled}
      className="h-[52px] rounded-full"
      style={style}
    >
      {Icon ? <Icon size={18} color={iconColor} /> : null}
      <Button.Label style={{ fontFamily: font.displayBold, fontSize: 16 }}>{label}</Button.Label>
    </Button>
  );
}
