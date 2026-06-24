import type { TabTriggerSlotProps } from "expo-router/ui";
import type { LucideIcon } from "lucide-react-native";
import { forwardRef } from "react";
import { Pressable, Text, View } from "react-native";

import { c, font } from "@/lib/theme";

// Botón de tab para el `Tabs` headless de expo-router. `asChild` le pasa
// isFocused + onPress + ref desde el <TabTrigger>.
// Activo: píldora coral-tint + icono coral + label blanco bold (como el diseño).
type TabButtonProps = TabTriggerSlotProps & { label: string; Icon: LucideIcon };

export const TabButton = forwardRef<View, TabButtonProps>(function TabButton(
  { label, Icon, isFocused, ...props },
  ref,
) {
  return (
    <Pressable
      ref={ref}
      {...props}
      className="flex-1 items-center justify-center rounded-[18px]"
      style={{
        gap: 3,
        paddingVertical: 8,
        paddingHorizontal: 4,
        backgroundColor: isFocused ? "#FF6B7A2E" : "transparent",
      }}
    >
      <Icon size={22} color={isFocused ? c.coral : c.textDim} />
      <Text
        style={{
          fontFamily: isFocused ? font.bodyBold : font.body,
          fontSize: 10,
          color: isFocused ? c.text : c.textDim,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
});
