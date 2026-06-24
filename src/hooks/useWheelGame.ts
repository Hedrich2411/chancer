import { useIsFocused } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Easing, runOnJS, useSharedValue, withTiming } from "react-native-reanimated";

import { pickWinner } from "@/lib/draw";
import { settleConfirm } from "@/lib/haptics";
import { useShake } from "@/hooks/useShake";

export type SpinState = "idle" | "spinning" | "done";

// Toda la lógica de la ruleta: pickWinner() decide PRIMERO, luego se anima la rueda
// hasta caer ahí. Incluye agitar-para-girar y gateo por foco. El screen solo presenta.
export function useWheelGame(count: number) {
  const rotation = useSharedValue(0);
  const [state, setState] = useState<SpinState>("idle");
  const [winner, setWinner] = useState<number | null>(null);
  const spinning = useRef(false);
  const focused = useIsFocused();

  const done = useCallback((w: number) => {
    spinning.current = false;
    setWinner(w);
    setState("done");
    settleConfirm();
  }, []);

  const spin = useCallback(() => {
    if (spinning.current || count < 1) return;
    spinning.current = true;
    const w = pickWinner(count);
    setWinner(null);
    setState("spinning");

    const seg = 360 / count;
    const jitter = (Math.random() - 0.5) * seg * 0.5; // cae dentro del segmento, no siempre al centro
    const landing = (360 - (w * seg + seg / 2) + jitter + 360) % 360;
    const base = rotation.value - (rotation.value % 360);
    const target = base + 360 * 5 + landing; // 5 vueltas + aterrizaje en el ganador

    rotation.value = withTiming(
      target,
      { duration: 3800, easing: Easing.out(Easing.cubic) },
      (fin) => {
        if (fin) runOnJS(done)(w);
      },
    );
  }, [count, rotation, done]);

  useShake(spin, { enabled: focused && state !== "spinning" });

  return { rotation, state, winner, spin };
}
