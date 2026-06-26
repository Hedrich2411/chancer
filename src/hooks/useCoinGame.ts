import { useCallback, useEffect, useRef, useState } from "react";

import { flipCoin } from "@/lib/draw";
import { settleConfirm } from "@/lib/haptics";
import { c } from "@/lib/theme";

export type CoinSide = "cruz" | "sello";
export type CoinState = "ready" | "flipping" | "done";

// 2 jugadores fijos (como el diseño). El jugador 1 elige lado; el 2 toma el opuesto.
export const COIN_PLAYERS = [
  { name: "Mía", color: c.pink },
  { name: "Jon", color: c.teal },
] as const;

const FLIP_MS = 1100;
const other = (s: CoinSide): CoinSide => (s === "cruz" ? "sello" : "cruz");

// Toda la lógica del juego de moneda: flipCoin() decide PRIMERO; el resultado se
// revela tras la animación. Marcador al mejor de N, historial y ganador.
export function useCoinGame() {
  const [p1Side, setP1Side] = useState<CoinSide>("cruz");
  const [bestOf, setBestOf] = useState(3);
  const [flips, setFlips] = useState<CoinSide[]>([]);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [state, setState] = useState<CoinState>("ready");
  const [lastSide, setLastSide] = useState<CoinSide | null>(null);

  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Espejos para leer lo último en la callback diferida (sin closures obsoletos).
  const scoresRef = useRef<[number, number]>([0, 0]);
  const flipsRef = useRef<CoinSide[]>([]);
  const cfgRef = useRef({ p1Side, bestOf });
  useEffect(() => {
    scoresRef.current = scores;
    flipsRef.current = flips;
    cfgRef.current = { p1Side, bestOf };
  });

  const needed = Math.floor(bestOf / 2) + 1;
  const sideOf = (player: number): CoinSide => (player === 0 ? p1Side : other(p1Side));
  const started = flips.length > 0 || state !== "ready";
  const winner = state === "done" ? (scores[0] >= scores[1] ? 0 : 1) : null;

  const reset = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    busy.current = false;
    setFlips([]);
    setScores([0, 0]);
    setLastSide(null);
    setState("ready");
  }, []);

  // Sólo se pueden cambiar lado y "mejor de" antes de empezar la partida.
  const chooseSide = useCallback((s: CoinSide) => {
    if (busy.current || flipsRef.current.length > 0) return;
    setP1Side(s);
  }, []);
  const chooseBestOf = useCallback((n: number) => {
    if (busy.current || flipsRef.current.length > 0) return;
    setBestOf(n);
  }, []);

  // Resuelve un resultado ya decidido: actualiza marcador, historial y estado.
  const settle = useCallback((newFlips: CoinSide[], s0: number, s1: number, last: CoinSide) => {
    const need = Math.floor(cfgRef.current.bestOf / 2) + 1;
    setFlips(newFlips);
    setScores([s0, s1]);
    setLastSide(last);
    setState(s0 >= need || s1 >= need ? "done" : "ready");
    settleConfirm();
    busy.current = false;
  }, []);

  const flip = useCallback(() => {
    if (busy.current || state === "done") return;
    busy.current = true;
    setState("flipping");
    const side = flipCoin();
    timer.current = setTimeout(() => {
      const p1 = cfgRef.current.p1Side; // jugador 0 = lado p1Side
      const s0 = scoresRef.current[0] + (side === p1 ? 1 : 0);
      const s1 = scoresRef.current[1] + (side === p1 ? 0 : 1);
      settle([...flipsRef.current, side], s0, s1, side);
    }, FLIP_MS);
  }, [state, settle]);

  // "Lanzar varias seguidas": resuelve la partida de un tirón (lógica) y la anima al final.
  const flipMany = useCallback(() => {
    if (busy.current || state === "done") return;
    busy.current = true;
    setState("flipping");
    timer.current = setTimeout(() => {
      const p1 = cfgRef.current.p1Side;
      const need = Math.floor(cfgRef.current.bestOf / 2) + 1;
      const newFlips = [...flipsRef.current];
      let [s0, s1] = scoresRef.current;
      let last: CoinSide = "cruz";
      while (s0 < need && s1 < need && newFlips.length < 99) {
        last = flipCoin();
        newFlips.push(last);
        if (last === p1) s0 += 1;
        else s1 += 1;
      }
      settle(newFlips, s0, s1, last);
    }, 900);
  }, [state, settle]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  return {
    p1Side,
    bestOf,
    flips,
    scores,
    state,
    lastSide,
    needed,
    started,
    winner,
    players: COIN_PLAYERS,
    sideOf,
    chooseSide,
    chooseBestOf,
    flip,
    flipMany,
    reset,
  };
}
