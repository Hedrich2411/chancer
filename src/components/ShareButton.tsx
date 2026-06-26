import { Share2 } from "lucide-react-native";
import { type JSX, type RefObject, useState } from "react";
import { Alert, type StyleProp, type View, type ViewStyle } from "react-native";

import { PillButton } from "@/components/ui";
import { shareViewShot } from "@/lib/share";

// Botón "Compartir" reutilizable: captura `targetRef` a imagen y abre el menú nativo.
export function ShareButton({
  targetRef,
  message,
  label = "Compartir",
  variant = "secondary",
  disabled = false,
  style,
}: {
  targetRef: RefObject<View | null>;
  message?: string;
  label?: string;
  variant?: "primary" | "gold" | "secondary" | "ghost";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}): JSX.Element {
  const [busy, setBusy] = useState(false);

  const onPress = async () => {
    if (busy) return;
    setBusy(true);
    const res = await shareViewShot(targetRef, message);
    setBusy(false);
    if (!res.ok) Alert.alert("No se pudo compartir", res.error ?? "Inténtalo de nuevo.");
  };

  return (
    <PillButton
      label={busy ? "Generando…" : label}
      Icon={Share2}
      variant={variant}
      onPress={onPress}
      disabled={disabled || busy}
      style={style}
    />
  );
}
