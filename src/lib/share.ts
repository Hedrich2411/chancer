import type { RefObject } from "react";
import type { View } from "react-native";
import Share from "react-native-share";
import { captureRef } from "react-native-view-shot";

export type ShareResult = { ok: boolean; error?: string };

// Captura la vista a un PNG temporal y abre el menú nativo de compartir con
// IMAGEN + TEXTO. Usamos archivo `file://` (no base64): react-native-share lo
// convierte a content:// vía su FileProvider en Android. Devuelve el error en vez
// de tragárselo para poder mostrarlo si algo falla.
export async function shareViewShot(
  ref: RefObject<View | null>,
  message?: string
): Promise<ShareResult> {
  if (!ref.current) return { ok: false, error: "La vista a compartir no está lista." };
  try {
    const path = await captureRef(ref, { format: "png", quality: 1 });
    const url = /^\w+:\/\//.test(path) ? path : `file://${path}`;
    await Share.open({ url, message, type: "image/png", failOnCancel: false });
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // Cerrar el menú sin elegir no es un error.
    if (/cancel|did not share|dismiss/i.test(msg)) return { ok: true };
    return { ok: false, error: msg };
  }
}
