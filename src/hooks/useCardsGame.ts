import { useCallback, useEffect, useRef, useState } from "react";

import { type Card, cardBeats, makeDeck, shuffle } from "@/lib/cards";
import { settleConfirm } from "@/lib/haptics";
import { c } from "@/lib/theme";

export type CardsMode = "una" | "mayor" | "varias";
export type CardsState = "ready" | "revealing" | "done";

export const CARD_COLORS = [c.pink, c.teal, c.coral, c.gold, c.primary, c.goldDeep];
const VARIAS_COUNT = 5;
const REVEAL_MS = 700;

// Cuántas cartas se roban según el modo. La lista de jugadores la maneja el screen
// (useParticipants, igual que la ruleta); aquí solo importa cuántos son.
const drawCount = (mode: CardsMode, playerCount: number) =>
  mode === "mayor" ? Math.max(2, playerCount) : mode === "varias" ? VARIAS_COUNT : 1;

// Lógica de cartas: el mazo decide (shuffle). "Mayor gana" reparte 1 carta a cada
// jugador y gana la más alta (desempate por palo); "Una"/"Varias" solo roban del mazo.
export function useCardsGame(playerCount: number) {
  const [mode, setMode] = useState<CardsMode>("mayor");
  const [reshuffle, setReshuffle] = useState(true);
  const [deck, setDeck] = useState<Card[]>(() => shuffle(makeDeck()));
  const [state, setState] = useState<CardsState>("ready");
  const [drawn, setDrawn] = useState<Card[]>([]);
  const [scores, setScores] = useState<number[]>(() => Array(playerCount).fill(0));
  const [winner, setWinner] = useState<number | null>(null);
  const [history, setHistory] = useState<Card[]>([]);

  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cfg = useRef({ mode, reshuffle, deck, playerCount });
  useEffect(() => {
    cfg.current = { mode, reshuffle, deck, playerCount };
  });

  const deckCount = deck.length;
  const started = state !== "ready" || drawn.length > 0;

  const reset = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    busy.current = false;
    setDrawn([]);
    setWinner(null);
    setState("ready");
    setScores(Array(cfg.current.playerCount).fill(0));
  }, []);

  // Cambiar la lista de jugadores invalida la partida → reinicia marcador y resultado.
  useEffect(() => {
    reset();
  }, [playerCount, reset]);

  const chooseMode = useCallback(
    (m: CardsMode) => {
      if (busy.current) return;
      setMode(m);
      reset();
    },
    [reset]
  );

  const toggleReshuffle = useCallback(() => setReshuffle((v) => !v), []);

  const draw = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setState("revealing");
    const { mode: m, reshuffle: re, deck: dk, playerCount: pc } = cfg.current;
    const count = drawCount(m, pc);
    const pool = dk.length >= count ? dk : shuffle(makeDeck());
    const cards = pool.slice(0, count);
    const rest = re ? shuffle(makeDeck()) : pool.slice(count);

    timer.current = setTimeout(() => {
      setDeck(rest);
      setDrawn(cards);
      setHistory((h) => [...cards, ...h].slice(0, 40));
      if (m === "mayor") {
        let wi = 0;
        for (let i = 1; i < cards.length; i++) if (cardBeats(cards[i], cards[wi])) wi = i;
        setWinner(wi);
        setScores((s) => s.map((v, i) => (i === wi ? v + 1 : v)));
      } else {
        setWinner(null);
      }
      setState("done");
      settleConfirm();
      busy.current = false;
    }, REVEAL_MS);
  }, []);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  return {
    mode,
    reshuffle,
    state,
    drawn,
    scores,
    winner,
    history,
    deckCount,
    started,
    colors: CARD_COLORS,
    chooseMode,
    toggleReshuffle,
    draw,
    reset,
  };
}
