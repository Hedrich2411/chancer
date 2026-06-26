import { Club, Diamond, Heart, type LucideIcon, Spade } from "lucide-react-native";
import type { JSX } from "react";
import { Text, View } from "react-native";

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

// Reverso (carta del mazo): superficie morada con emblema de picas dorado.
export function CardBack({ size = 138 }: { size?: number }): JSX.Element {
  return (
    <View
      style={{
        width: size,
        height: size * 1.43,
        borderRadius: 14,
        backgroundColor: c.surface2,
        borderWidth: 1,
        borderColor: "#FFCB573D",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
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
