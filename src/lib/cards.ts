// Baraja francesa: lógica pura del mazo. El sorteo lo decide esto (shuffle/Math.random).
export type Suit = "spade" | "heart" | "diamond" | "club";
export type Card = { rank: number; suit: Suit; id: number };

const SUITS: Suit[] = ["spade", "heart", "diamond", "club"];

// id ÚNICO global: cada baraja nueva (rebarajar) sigue contando desde donde quedó,
// para que el historial nunca tenga dos cartas con el mismo id (keys de React).
let nextId = 0;

// rank 2..14 (11=J, 12=Q, 13=K, 14=A → el As es la más alta).
export function makeDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) deck.push({ rank, suit, id: nextId++ });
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

// Desempate de "carta alta": picas > corazones > diamantes > tréboles.
const SUIT_RANK: Record<Suit, number> = { spade: 4, heart: 3, diamond: 2, club: 1 };
// ¿La carta `a` gana a `b`? Mayor rango; si empatan, gana el palo más alto.
export const cardBeats = (a: Card, b: Card): boolean =>
  a.rank !== b.rank ? a.rank > b.rank : SUIT_RANK[a.suit] > SUIT_RANK[b.suit];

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

// Self-check: `npx tsx src/lib/cards.ts` (dead code en el bundle de RN).
declare const module: unknown;
if ((require as { main?: unknown }).main === module) {
  const deck = makeDeck();
  if (deck.length !== 52) throw new Error(`baraja de ${deck.length}, no 52`);
  if (new Set(deck.map((card) => card.id)).size !== 52) throw new Error("ids no únicos");
  if (new Set(deck.map((card) => card.rank)).size !== 13) throw new Error("faltan rangos");

  const A = (suit: Suit): Card => ({ rank: 14, suit, id: -1 });
  const K = (suit: Suit): Card => ({ rank: 13, suit, id: -2 });
  if (!cardBeats(A("club"), K("spade"))) throw new Error("As debe ganar a Rey");
  if (!cardBeats(K("spade"), K("heart"))) throw new Error("empate: picas > corazones");
  if (cardBeats(K("heart"), K("spade"))) throw new Error("desempate de palo invertido");

  console.log("ok: baraja 52 única (13 rangos × 4 palos) y cardBeats correcto");
}
