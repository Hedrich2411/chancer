import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { BottomSheet } from "heroui-native";
import { Dices } from "lucide-react-native";
import type { JSX } from "react";
import { Text, View } from "react-native";

import { PillButton } from "@/components/ui";
import type { RollEntry } from "@/hooks/useDiceGame";
import { c, font } from "@/lib/theme";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  history: RollEntry[];
  onClear: () => void;
};

// Historial de tiradas (HeroUI BottomSheet como contenedor; filas con estilo del proyecto).
export function DiceHistorySheet({ isOpen, onOpenChange, history, onClear }: Props): JSX.Element {
  return (
    <BottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Content
          snapPoints={["70%"]}
          backgroundStyle={{ backgroundColor: c.bg2 }}
          handleIndicatorStyle={{ backgroundColor: c.border }}
        >
          <BottomSheetScrollView
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: 28,
              gap: 14,
            }}
          >
            <View style={{ gap: 4 }}>
              <BottomSheet.Title
                style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}
              >
                Historial
              </BottomSheet.Title>
              <Text style={{ fontFamily: font.body, fontSize: 13, color: c.textMuted }}>
                {history.length === 0
                  ? "Aún no hay tiradas"
                  : `${history.length} ${history.length === 1 ? "tirada" : "tiradas"}`}
              </Text>
            </View>

            {history.length === 0 ? (
              <View style={{ alignItems: "center", gap: 10, paddingVertical: 40 }}>
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 999,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: c.surface,
                    borderWidth: 1,
                    borderColor: c.border,
                  }}
                >
                  <Dices size={26} color={c.textMuted} />
                </View>
                <Text style={{ fontFamily: font.body, fontSize: 13, color: c.textDim }}>
                  Lanza los dados para empezar
                </Text>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                {history.map((entry) => (
                  <View
                    key={entry.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      backgroundColor: c.surface,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: c.border,
                      paddingVertical: 10,
                      paddingHorizontal: 14,
                    }}
                  >
                    <View style={{ flexDirection: "row", gap: 6, flex: 1 }}>
                      {entry.faces.map((f, i) => (
                        <View
                          key={i}
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 8,
                            backgroundColor: "#FFFFFF",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{ fontFamily: font.displayBold, fontSize: 14, color: c.coral }}
                          >
                            {f}
                          </Text>
                        </View>
                      ))}
                    </View>
                    <Text style={{ fontFamily: font.body, fontSize: 12, color: c.textMuted }}>
                      Total
                    </Text>
                    <Text style={{ fontFamily: font.displayBold, fontSize: 20, color: c.gold }}>
                      {entry.total}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {history.length > 0 && (
              <PillButton label="Limpiar historial" variant="ghost" danger onPress={onClear} />
            )}
          </BottomSheetScrollView>
        </BottomSheet.Content>
      </BottomSheet.Portal>
    </BottomSheet>
  );
}
