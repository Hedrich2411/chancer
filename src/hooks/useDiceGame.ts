import { useIsFocused } from "expo-router";
import { Accelerometer } from "expo-sensors";
import { useCallback, useEffect, useRef, useState } from "react";

import { rollDie } from "@/lib/draw";
import { settleConfirm, shakePulse } from "@/lib/haptics";

// ponytail: knobs de calibración. El acelerómetro real varía por dispositivo;
// estos umbrales se tunean en mano hasta que el agite se sienta bien.
const UPDATE_INTERVAL_MS = 60; // muestreo del sensor
const SHAKE_THRESHOLD = 1.3; // magnitud (en g, reposo ≈ 1) que cuenta como agite
const ENERGY_TO_ROLL = 6; // energía acumulada que dispara el lanzamiento
const ENERGY_DECAY = 0.85; // se pierde energía cuando dejas de agitar
const PULSE_INTERVAL_MS = 110; // throttle de la háptica de agite
const ROLL_BASE_MS = 600; // duración mínima de rodar
const ROLL_MAX_EXTRA_MS = 700; // extra de rodar a intensidad máxima
const TAP_INTENSITY = 0.55; // energía visual cuando se lanza con el botón

export type RollState = "idle" | "charging" | "rolling" | "settled";
export type RollEntry = { id: number; faces: number[]; total: number };

const magnitude = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const rollFaces = (count: number) => Array.from({ length: count }, () => rollDie());

// Toda la lógica del juego de dados: sorteo (rollDie), agite (acelerómetro),
// máquina de estados y gateo por foco. El screen solo presenta.
export function useDiceGame(initialCount = 2) {
  const [count, setCount] = useState(initialCount);
  const [state, setState] = useState<RollState>("idle");
  const [faces, setFaces] = useState<number[]>(() => rollFaces(initialCount));
  const [intensity, setIntensity] = useState(0); // 0..1, energía visual (no decide el número)
  const [history, setHistory] = useState<RollEntry[]>([]);

  const focused = useIsFocused();
  const stateRef = useRef<RollState>("idle");
  const countRef = useRef(initialCount);
  const energyRef = useRef(0);
  const lastPulseRef = useRef(0);
  const nextId = useRef(0);
  const rollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Espejo de state/count en refs para las callbacks async del sensor (que no
  // ven el valor capturado del render). Se sincroniza tras el commit, no en render.
  useEffect(() => {
    stateRef.current = state;
    countRef.current = count;
  });

  // energía del agite → energía visual; rollFaces() → números finales (decididos primero).
  const triggerRoll = useCallback((visualIntensity: number) => {
    if (stateRef.current === "rolling") return;
    if (rollTimer.current) clearTimeout(rollTimer.current);
    energyRef.current = 0;

    const i = Math.max(0.2, Math.min(1, visualIntensity));
    const newFaces = rollFaces(countRef.current);
    setIntensity(i);
    setFaces(newFaces);
    setState("rolling");

    const duration = ROLL_BASE_MS + ROLL_MAX_EXTRA_MS * i;
    rollTimer.current = setTimeout(() => {
      setState("settled");
      settleConfirm();
      // Registrar en el historial al asentar (cuando la cara real ya es definitiva).
      const entry: RollEntry = {
        id: nextId.current++,
        faces: newFaces,
        total: newFaces.reduce((a, b) => a + b, 0),
      };
      setHistory((h) => [entry, ...h].slice(0, 50));
    }, duration);
  }, []);

  // Botón "Tocar para lanzar" (y prueba en simulador sin sensores).
  const tapRoll = useCallback(() => triggerRoll(TAP_INTENSITY), [triggerRoll]);

  const setDiceCount = useCallback((n: number) => {
    if (rollTimer.current) clearTimeout(rollTimer.current);
    energyRef.current = 0;
    setCount(n);
    setFaces(rollFaces(n));
    setState("idle");
  }, []);

  useEffect(() => {
    // Solo escucha el agite en su tab; fuera de foco no suscribe (no vibra en otras pantallas).
    if (!focused) return;
    Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      // Ignoramos el agite solo mientras rueda; ya asentado, un nuevo agite vuelve a sortear.
      if (stateRef.current === "rolling") return;

      const excess = magnitude(x, y, z) - 1; // cuánto supera a la gravedad en reposo
      if (excess > SHAKE_THRESHOLD - 1) {
        energyRef.current += excess;
        if (stateRef.current === "idle") setState("charging");

        const now = Date.now();
        if (now - lastPulseRef.current > PULSE_INTERVAL_MS) {
          lastPulseRef.current = now;
          shakePulse();
        }
        if (energyRef.current >= ENERGY_TO_ROLL) {
          triggerRoll(Math.min(1, energyRef.current / (ENERGY_TO_ROLL * 1.5)));
        }
      } else {
        energyRef.current *= ENERGY_DECAY;
        if (stateRef.current === "charging" && energyRef.current < 0.5) setState("idle");
      }
    });

    return () => {
      sub.remove();
      if (rollTimer.current) clearTimeout(rollTimer.current);
    };
  }, [focused, triggerRoll]);

  const clearHistory = useCallback(() => setHistory([]), []);

  const total = faces.reduce((a, b) => a + b, 0);
  return { state, faces, total, intensity, count, setDiceCount, tapRoll, history, clearHistory };
}
