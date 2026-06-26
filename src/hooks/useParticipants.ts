import { useCallback, useState } from "react";

// Lista inicial de ejemplo. El usuario la edita; (siguiente fase) se persistirá.
const DEFAULT_NAMES = [
  "Sofía",
  "Mateo",
  "Valentina",
  "Diego",
  "Camila",
  "Lucas",
  "Isabela",
  "Tomás",
];

// Estado de los participantes de la ruleta: añadir, quitar y limpiar.
// Sin duplicados (ignora mayúsculas y espacios). La pantalla deriva el color por índice.
export function useParticipants(initial: string[] = DEFAULT_NAMES) {
  const [participants, setParticipants] = useState<string[]>(initial);

  const add = useCallback(
    (raw: string): boolean => {
      const name = raw.trim();
      if (!name) return false;
      if (participants.some((p) => p.toLowerCase() === name.toLowerCase())) return false;
      setParticipants((prev) => [...prev, name]);
      return true;
    },
    [participants]
  );

  const removeAt = useCallback((index: number) => {
    setParticipants((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clear = useCallback(() => setParticipants([]), []);

  return { participants, add, removeAt, clear };
}
