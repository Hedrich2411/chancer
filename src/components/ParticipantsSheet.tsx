import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { LinearGradient } from "expo-linear-gradient";
import { BottomSheet } from "heroui-native";
import { Plus, X } from "lucide-react-native";
import { type JSX, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { PillButton } from "@/components/ui";
import { c, font } from "@/lib/theme";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  participants: string[];
  colors: string[];
  onAdd: (name: string) => boolean;
  onRemoveAt: (index: number) => void;
  onClear: () => void;
};

// Editor de participantes en una hoja inferior (HeroUI BottomSheet como contenedor).
// Input y botones con el estilo del proyecto (paleta sorteo), no el tema de HeroUI.
export function ParticipantsSheet({
  isOpen,
  onOpenChange,
  participants,
  colors,
  onAdd,
  onRemoveAt,
  onClear,
}: Props): JSX.Element {
  const [name, setName] = useState("");
  const canAdd = name.trim().length > 0;

  const submit = () => {
    if (onAdd(name)) setName("");
  };

  return (
    <BottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Content
          snapPoints={["72%"]}
          keyboardBehavior="interactive"
          backgroundStyle={{ backgroundColor: c.bg2 }}
          handleIndicatorStyle={{ backgroundColor: c.border }}
        >
          <BottomSheetScrollView
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: 28,
              gap: 16,
            }}
          >
            <View style={{ gap: 4 }}>
              <BottomSheet.Title
                style={{ fontFamily: font.displayBold, fontSize: 20, color: c.text }}
              >
                Participantes
              </BottomSheet.Title>
              <Text style={{ fontFamily: font.body, fontSize: 13, color: c.textMuted }}>
                {participants.length} en la ruleta · mínimo 2 para girar
              </Text>
            </View>

            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <TextInput
                value={name}
                onChangeText={setName}
                onSubmitEditing={submit}
                placeholder="Añadir nombre…"
                placeholderTextColor={c.textDim}
                returnKeyType="done"
                autoCapitalize="words"
                style={{
                  flex: 1,
                  height: 50,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: c.border,
                  backgroundColor: c.surface,
                  paddingHorizontal: 16,
                  color: c.text,
                  fontFamily: font.body,
                  fontSize: 15,
                }}
              />
              <Pressable onPress={submit} disabled={!canAdd} style={{ opacity: canAdd ? 1 : 0.5 }}>
                <LinearGradient
                  colors={[c.primary, c.pink]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Plus size={22} color="#FFFFFF" />
                </LinearGradient>
              </Pressable>
            </View>

            <View style={{ gap: 8 }}>
              {participants.map((p, i) => (
                <View
                  key={p}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    backgroundColor: c.surface,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: c.border,
                    paddingVertical: 10,
                    paddingLeft: 14,
                    paddingRight: 8,
                  }}
                >
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: colors[i % colors.length],
                    }}
                  />
                  <Text
                    style={{ flex: 1, fontFamily: font.bodySemibold, fontSize: 15, color: c.text }}
                  >
                    {p}
                  </Text>
                  <Pressable onPress={() => onRemoveAt(i)} hitSlop={8} style={{ padding: 8 }}>
                    <X size={18} color={c.textMuted} />
                  </Pressable>
                </View>
              ))}
            </View>

            {participants.length > 0 && (
              <PillButton label="Limpiar todo" variant="ghost" danger onPress={onClear} />
            )}
          </BottomSheetScrollView>
        </BottomSheet.Content>
      </BottomSheet.Portal>
    </BottomSheet>
  );
}
