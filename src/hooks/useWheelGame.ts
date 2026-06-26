import { useCallback, useRef, useState } from "react";
import { Easing, runOnJS, useSharedValue, withTiming } from "react-native-reanimated";

import { pickWinner } from "@/lib/draw";
import { settleConfirm } from "@/lib/haptics";

export type SpinState = "idle" | "spinning" | "done";

// Toda la lógica de la ruleta: pickWinner() decide PRIMERO, luego se anima la rueda
// hasta caer ahí. Se gira tocando/flickeando la rueda (gesto) o con el botón.
// El screen y el gesto solo presentan; el resultado lo decide la lógica.
export function useWheelGame(count: number) {
  const rotation = useSharedValue(0);
  const [state, setState] = useState<SpinState>("idle");
  const [winner, setWinner] = useState<number | null>(null);
  const spinning = useRef(false);

  const done = useCallback((w: number) => {
    spinning.current = false;
    setWinner(w);
    setState("done");
    settleConfirm();
  }, []);

  // Vuelve a "idle" sin ganador. Lo usa la pantalla al editar/eliminar participantes,
  // porque cualquier cambio en la lista invalida el resultado anterior.
  const reset = useCallback(() => {
    spinning.current = false;
    setWinner(null);
    setState("idle");
  }, []);

  // `turns`: vueltas base. La fuerza del flick las ajusta (feel), pero el ganador
  // NO depende de ellas — se elige antes y la rueda aterriza ahí.
  const spin = useCallback(
    (turns = 5) => {
      if (spinning.current || count < 1) return;
      spinning.current = true;
      const w = pickWinner(count);
      setWinner(null);
      setState("spinning");

      const seg = 360 / count;
      const jitter = (Math.random() - 0.5) * seg * 0.5; // cae dentro del segmento, no siempre al centro
      const landing = (360 - (w * seg + seg / 2) + jitter + 360) % 360;
      const current = rotation.get(); // arranca desde donde quedó la rueda (tras arrastrarla)
      const base = current - (current % 360);
      const safeTurns = Math.min(8, Math.max(2, Math.round(turns)));
      const target = base + 360 * safeTurns + landing;

      rotation.set(
        withTiming(target, { duration: 3800, easing: Easing.out(Easing.cubic) }, (fin) => {
          if (fin) runOnJS(done)(w);
        })
      );
    },
    [count, rotation, done]
  );

  return { rotation, state, winner, spin, reset };
}
