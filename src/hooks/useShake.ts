import { useEffect, useRef } from "react";
import { Accelerometer } from "expo-sensors";

// Dispara onShake con un agite fuerte. Genérico (lo usa la ruleta).
// ponytail: threshold/cooldown son knobs de calibración por dispositivo.
export function useShake(
  onShake: () => void,
  { enabled = true, threshold = 1.8, cooldownMs = 1500 } = {},
): void {
  const cb = useRef(onShake);
  cb.current = onShake;
  const last = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    Accelerometer.setUpdateInterval(80);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const m = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (m > threshold && now - last.current > cooldownMs) {
        last.current = now;
        cb.current();
      }
    });
    return () => sub.remove();
  }, [enabled, threshold, cooldownMs]);
}
