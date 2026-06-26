import { useCallback, useEffect, useRef, useState } from "react";

import { type Card, makeDeck, shuffle } from "@/lib/cards";
import { settleConfirm } from "@/lib/haptics";
import { c } from "@/lib/theme";

export type CardsMode = "una" | "mayor" | "varias";
export type CardsState = "ready" | "revealing" | "done";

export const CARD_COLORS = [c.pink, c.teal, c.coral, c.gold, c.primary, c.goldDeep];
const DEFAULT_PLAYERS = ["Mía", "Jon"];
const VARIAS_COUNT = 5;
const REVEAL_MS = 700;

// Cuántas cartas se roban según el modo.
const drawCount = (mode: CardsMode, playerCount: number) =>
  mode === "mayor" ? Math.max(2, playerCount) : mode === "varias" ? VARIAS_COUNT : 1;

// Toda la lógica de cartas: el mazo decide (shuffle). "Mayor gana" reparte 1 carta a
// cada jugador y gana la más alta; "Una"/"Varias" sólo roban del mazo.
export function useCardsGame() {
  const [mode, setMode] = useState<CardsMode>("mayor");
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYERS);
  const [reshuffle, setReshuffle] = useState(true);
  const [deck, setDeck] = useState<Card[]>(() => shuffle(makeDeck()));
  const [state, setState] = useState<CardsState>("ready");
  const [drawn, setDrawn] = useState<Card[]>([]);
  const [scores, setScores] = useState<number[]>(() => DEFAULT_PLAYERS.map(() => 0));
  const [winner, setWinner] = useState<number | null>(null);
  const [history, setHistory] = useState<Card[]>([]);

  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cfg = useRef({ mode, players, reshuffle, deck });
  useEffect(() => {
    cfg.current = { mode, players, reshuffle, deck };
  });

  const deckCount = deck.length;
  const started = state !== "ready" || drawn.length > 0;

  // Vuelve a "listo" sin resultado; al cambiar la config la partida se reinicia.
  const reset = useCallback((nextPlayers?: string[]) => {
    if (timer.current) clearTimeout(timer.current);
    busy.current = false;
    setDrawn([]);
    setWinner(null);
    setState("ready");
    setScores((nextPlayers ?? cfg.current.players).map(() => 0));
  }, []);

  const chooseMode = useCallback(
    (m: CardsMode) => {
      if (busy.current) return;
      setMode(m);
      reset();
    },
    [reset]
  );

  const toggleReshuffle = useCallback(() => setReshuffle((v) => !v), []);

  const addPlayer = useCallback(() => {
    if (busy.current || cfg.current.players.length >= 6) return;
    const next = [...cfg.current.players, `Jugador ${cfg.current.players.length + 1}`];
    setPlayers(next);
    reset(next);
  }, [reset]);

  const removePlayer = useCallback(
    (i: number) => {
      if (busy.current || cfg.current.players.length <= 2) return;
      const next = cfg.current.players.filter((_, idx) => idx !== i);
      setPlayers(next);
      reset(next);
    },
    [reset]
  );

  const reshuffleDeck = useCallback(() => {
    setDeck(shuffle(makeDeck()));
    reset();
  }, [reset]);

  const draw = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setState("revealing");
    const { mode: m, players: ps, reshuffle: re, deck: dk } = cfg.current;
    const count = drawCount(m, ps.length);
    const pool = dk.length >= count ? dk : shuffle(makeDeck());
    const cards = pool.slice(0, count);
    const rest = re ? shuffle(makeDeck()) : pool.slice(count);

    timer.current = setTimeout(() => {
      setDeck(rest);
      setDrawn(cards);
      setHistory((h) => [...cards, ...h].slice(0, 40));
      if (m === "mayor") {
        let wi = 0;
        for (let i = 1; i < cards.length; i++) if (cards[i].rank > cards[wi].rank) wi = i;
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
    players,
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
    addPlayer,
    removePlayer,
    reshuffleDeck,
    draw,
    reset,
  };
}
