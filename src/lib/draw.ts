// Lógica del sorteo: el resultado lo decide ESTO, no la física ni la animación.
// La animación solo presenta lo que aquí se decide — es lo que hace el sorteo honesto.

// ponytail: una línea — el resultado del dado es esto, nada más
export const rollDie = (sides = 6): number => 1 + Math.floor(Math.random() * sides);

// Ganador de la ruleta: índice 0..count-1. La lógica decide; la animación solo presenta.
export const pickWinner = (count: number): number => Math.floor(Math.random() * count);

// Lanzamiento de moneda: cara/sello al azar. La lógica decide; la animación presenta.
export const flipCoin = (): "cruz" | "sello" => (Math.random() < 0.5 ? "cruz" : "sello");

// Clasifica una tirada para la celebración: "max" = todas en la cara máxima (p.ej. todo 6),
// "same" = todas iguales (dobles/triples). Requiere 2+ dados; si no, no hay celebración.
export function classifyRoll(faces: number[], sides = 6): "max" | "same" | null {
  if (faces.length < 2) return null;
  const allSame = faces.every((f) => f === faces[0]);
  if (!allSame) return null;
  return faces[0] === sides ? "max" : "same";
}

// Self-check: corre con `npx tsx src/lib/draw.ts` (dead code en el bundle de RN).
// `module` lo provee el runtime CJS (Metro/tsx); type-only, no emite nada.
declare const module: unknown;
if ((require as { main?: unknown }).main === module) {
  const sides = 6;
  const seen = new Set<number>();
  for (let i = 0; i < 100_000; i++) {
    const v = rollDie(sides);
    if (v < 1 || v > sides || !Number.isInteger(v)) {
      throw new Error(`fuera de rango: ${v}`);
    }
    seen.add(v);
  }
  if (seen.size !== sides) throw new Error(`faltan caras: ${[...seen].sort()}`);

  const wins = new Set<number>();
  for (let i = 0; i < 100_000; i++) {
    const w = pickWinner(8);
    if (w < 0 || w > 7 || !Number.isInteger(w)) throw new Error(`ganador fuera de rango: ${w}`);
    wins.add(w);
  }
  if (wins.size !== 8) throw new Error(`faltan ganadores: ${[...wins].sort()}`);

  console.log(`ok: caras 1..${sides} y ganadores 0..7, todos en rango`);
}
