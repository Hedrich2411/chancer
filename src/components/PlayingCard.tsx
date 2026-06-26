import { Club, Diamond, Heart, type LucideIcon, Spade } from "lucide-react-native";
import { type JSX, useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { type Card, isRed, rankLabel, type Suit } from "@/lib/cards";
import { c, font } from "@/lib/theme";

const SUIT_ICON: Record<Suit, LucideIcon> = {
  spade: Spade,
  heart: Heart,
  diamond: Diamond,
  club: Club,
};
const RED = "#D11B3C";
const BLACK = "#1A1226";
const PAPER = "#FBF7EE";

const colorOf = (s: Suit) => (isRed(s) ? RED : BLACK);

// Carta boca arriba: esquina (rango + palo), palo grande al centro, esquina invertida.
export function PlayingCard({
  card,
  size = 138,
  highlight = false,
}: {
  card: Card;
  size?: number;
  highlight?: boolean;
}): JSX.Element {
  const color = colorOf(card.suit);
  const Icon = SUIT_ICON[card.suit];
  const label = rankLabel(card.rank);

  const corner = (rotated: boolean) => (
    <View
      style={{
        position: "absolute",
        alignItems: "center",
        gap: 1,
        ...(rotated
          ? { bottom: 10, right: 10, transform: [{ rotate: "180deg" }] }
          : { top: 10, left: 10 }),
      }}
    >
      <Text
        style={{
          fontFamily: font.displayBold,
          fontSize: size * 0.15,
          color,
          lineHeight: size * 0.16,
        }}
      >
        {label}
      </Text>
      <Icon size={size * 0.1} color={color} fill={color} />
    </View>
  );

  return (
    <View
      style={{
        width: size,
        height: size * 1.43,
        borderRadius: 14,
        backgroundColor: PAPER,
        borderWidth: highlight ? 3 : 1,
        borderColor: highlight ? c.gold : "#E0D9C6",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {corner(false)}
      <Icon size={size * 0.42} color={color} fill={color} />
      {corner(true)}
    </View>
  );
}

// Reverso (carta del mazo): superficie morada con patrón de puntos dorados + emblema.
export function CardBack({ size = 138 }: { size?: number }): JSX.Element {
  const h = size * 1.43;
  const gap = size * 0.17;
  const dotR = size * 0.018;
  const cols = Math.max(1, Math.round(size / gap) + 1);
  const rows = Math.max(1, Math.round(h / gap) + 1);
  const offX = (size - (cols - 1) * gap) / 2;
  const offY = (h - (rows - 1) * gap) / 2;

  return (
    <View
      style={{
        width: size,
        height: h,
        borderRadius: 14,
        backgroundColor: c.surface2,
        borderWidth: 1,
        borderColor: "#FFCB573D",
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, col) => (
          <View
            key={`${r}-${col}`}
            style={{
              position: "absolute",
              left: offX + col * gap - dotR,
              top: offY + r * gap - dotR,
              width: dotR * 2,
              height: dotR * 2,
              borderRadius: dotR,
              backgroundColor: "#FFCB5733",
            }}
          />
        ))
      )}
      <View
        style={{
          width: size * 0.34,
          height: size * 0.34,
          borderRadius: 999,
          backgroundColor: "#0E0B1ECC",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Spade size={size * 0.16} color={c.gold} fill={c.gold} />
      </View>
    </View>
  );
}

// Mini carta para el historial.
export function MiniCard({ card }: { card: Card }): JSX.Element {
  const color = colorOf(card.suit);
  const Icon = SUIT_ICON[card.suit];
  return (
    <View
      style={{
        width: 46,
        height: 62,
        borderRadius: 8,
        backgroundColor: PAPER,
        borderWidth: 1,
        borderColor: "#E0D9C6",
        paddingTop: 4,
        alignItems: "center",
        gap: 2,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
        <Text style={{ fontFamily: font.displayBold, fontSize: 11, color }}>
          {rankLabel(card.rank)}
        </Text>
        <Icon size={8} color={color} fill={color} />
      </View>
      <Icon size={20} color={color} fill={color} />
    </View>
  );
}

// Carta que se voltea (flip 3D de reverso → cara) al montarse. `delay` escalona varias.
export function FlipCard({
  card,
  size = 138,
  highlight = false,
  delay = 0,
}: {
  card: Card;
  size?: number;
  highlight?: boolean;
  delay?: number;
}): JSX.Element {
  const flip = useSharedValue(0);
  useEffect(() => {
    flip.value = withDelay(delay, withTiming(180, { duration: 520, easing: Easing.out(Easing.cubic) }));
  }, [flip, delay]);

  // backfaceVisibility oculta cada lado cuando mira hacia atrás → no se ven a la vez.
  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${flip.value}deg` }],
  }));
  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${flip.value + 180}deg` }],
  }));

  return (
    <View style={{ width: size, height: size * 1.43 }}>
      <Animated.View style={[{ position: "absolute", backfaceVisibility: "hidden" }, backStyle]}>
        <CardBack size={size} />
      </Animated.View>
      <Animated.View style={[{ position: "absolute", backfaceVisibility: "hidden" }, frontStyle]}>
        <PlayingCard card={card} size={size} highlight={highlight} />
      </Animated.View>
    </View>
  );
}
