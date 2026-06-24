// Wrappers finos de patrones hápticos. La háptica no es un extra: es la mecánica
// que hace que lanzar se sienta vivo y no como un botón que escupe un número.
import * as Haptics from "expo-haptics";

// Golpecito por cada pico de agite (lo throttlea el hook de agite).
export const shakePulse = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// El dado "toca la mesa" al aterrizar.
export const landThump = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

// Resultado fijado.
export const settleConfirm = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
