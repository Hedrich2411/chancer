// Baraja francesa: lógica pura del mazo. El sorteo lo decide esto (shuffle/Math.random).
export type Suit = "spade" | "heart" | "diamond" | "club";
export type Card = { rank: number; suit: Suit; id: number };

const SUITS: Suit[] = ["spade", "heart", "diamond", "club"];

// rank 2..14 (11=J, 12=Q, 13=K, 14=A → el As es la más alta).
export function makeDeck(): Card[] {
  const deck: Card[] = [];
  let id = 0;
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) deck.push({ rank, suit, id: id++ });
  }
  return deck;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const isRed = (s: Suit): boolean => s === "heart" || s === "diamond";

const RANK_SHORT: Record<number, string> = { 11: "J", 12: "Q", 13: "K", 14: "A" };
export const rankLabel = (rank: number): string =>
  rank <= 10 ? String(rank) : (RANK_SHORT[rank] ?? "?");

const RANK_ES: Record<number, string> = { 11: "Jota", 12: "Reina", 13: "Rey", 14: "As" };
const SUIT_ES: Record<Suit, string> = {
  spade: "Picas",
  heart: "Corazones",
  diamond: "Diamantes",
  club: "Tréboles",
};

export function cardName(card: Card): string {
  const r = card.rank <= 10 ? String(card.rank) : RANK_ES[card.rank];
  return `${r} de ${SUIT_ES[card.suit]}`;
}
