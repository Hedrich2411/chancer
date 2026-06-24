import { Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { Sora_600SemiBold, Sora_700Bold } from "@expo-google-fonts/sora";
import { useFonts } from "expo-font";
import { TabList, TabSlot, TabTrigger, Tabs } from "expo-router/ui";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { HeroUINativeProvider } from "heroui-native";
import { CircleDot, Dices, House, SlidersHorizontal } from "lucide-react-native";
import { useEffect, type JSX } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { TabButton } from "@/components/TabBar";
import { c } from "@/lib/theme";

import "../global.css";

SplashScreen.preventAutoHideAsync();

// Tabs reales de expo-router con barra (cápsula) custom. Mantiene las pantallas
// montadas → cambiar de tab es instantáneo.
function AppTabs(): JSX.Element {
  const insets = useSafeAreaInsets();
  return (
    <Tabs>
      <TabSlot />
      <TabList
        style={{
          flexDirection: "row",
          gap: 4,
          backgroundColor: c.surface,
          borderColor: c.border,
          borderWidth: 1,
          borderRadius: 999,
          paddingVertical: 6,
          paddingHorizontal: 8,
          marginHorizontal: 16,
          marginTop: 8,
          marginBottom: insets.bottom || 12,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
          elevation: 12,
        }}
      >
        <TabTrigger name="home" href="/" asChild>
          <TabButton label="Inicio" Icon={House} />
        </TabTrigger>
        <TabTrigger name="dice" href="/dice" asChild>
          <TabButton label="Dados" Icon={Dices} />
        </TabTrigger>
        <TabTrigger name="wheel" href="/wheel" asChild>
          <TabButton label="Ruleta" Icon={CircleDot} />
        </TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild>
          <TabButton label="Ajustes" Icon={SlidersHorizontal} />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

export default function RootLayout(): JSX.Element | null {
  const [loaded] = useFonts({
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Sora_600SemiBold,
    Sora_700Bold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.bg }}>
      <SafeAreaProvider>
        <HeroUINativeProvider>
          <StatusBar style="light" />
          <AppTabs />
        </HeroUINativeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
