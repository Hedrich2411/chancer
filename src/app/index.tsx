import { type Href, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronRight,
  Club,
  Coins,
  Dice5,
  Dices,
  Disc3,
  Hourglass,
  Settings,
  Smartphone,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import type { JSX } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CircleButton, Glow } from "@/components/ui";
import { c, font, radius } from "@/lib/theme";

function MenuCard({
  colors,
  shadowColor,
  Visual,
  title,
  subtitle,
  HintIcon,
  hint,
  onPress,
}: {
  colors: [string, string];
  shadowColor: string;
  Visual: LucideIcon;
  title: string;
  subtitle: string;
  HintIcon: LucideIcon;
  hint: string;
  onPress: () => void;
}): JSX.Element {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.7 }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
          borderRadius: radius.md,
          padding: 18,
          shadowColor,
          shadowOffset: { width: 0, height: 14 },
          shadowOpacity: 0.45,
          shadowRadius: 24,
          elevation: 10,
        }}
      >
        <View className="h-[88px] w-[88px] items-center justify-center rounded-[22px] bg-white/15">
          <Visual size={44} color="#FFFFFF" />
        </View>
        <View className="flex-1 gap-1.5">
          <Text className="text-white" style={{ fontFamily: font.displayBold, fontSize: 23 }}>
            {title}
          </Text>
          <Text
            className="text-white/80"
            style={{ fontFamily: font.body, fontSize: 13, lineHeight: 17 }}
          >
            {subtitle}
          </Text>
          <View
            className="flex-row items-center gap-1.5 self-start rounded-full bg-white/15"
            style={{ paddingVertical: 5, paddingLeft: 9, paddingRight: 10 }}
          >
            <HintIcon size={13} color="#FFFFFF" />
            <Text className="text-white" style={{ fontFamily: font.bodySemibold, fontSize: 11 }}>
              {hint}
            </Text>
          </View>
        </View>
        <View className="h-[38px] w-[38px] items-center justify-center rounded-full bg-white/20">
          <ChevronRight size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const MORE: { Icon: LucideIcon; color: string; label: string; href?: Href }[] = [
  { Icon: Coins, color: c.gold, label: "Monedas", href: "/coin" },
  { Icon: Club, color: c.teal, label: "Cartas", href: "/cards" },
  { Icon: UserRound, color: c.coral, label: "Nombres" },
];

export default function MenuScreen(): JSX.Element {
  const router = useRouter();
  const go = (path: Href) => () => router.navigate(path);

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow color={c.coral} size={360} left={-90} top={-70} opacity={0.28} />
      <Glow color={c.primary} size={340} left={170} top={300} opacity={0.26} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 16, gap: 26 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand row */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <LinearGradient
              colors={[c.gold, c.coral]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 42,
                height: 42,
                borderRadius: 13,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={22} color="#1A0B22" />
            </LinearGradient>
            <View>
              <Text
                className="text-sorteo-text"
                style={{ fontFamily: font.displayBold, fontSize: 20 }}
              >
                Sortéalo
              </Text>
              <Text
                className="text-sorteo-text-dim"
                style={{ fontFamily: font.body, fontSize: 11 }}
              >
                Sorteos al azar
              </Text>
            </View>
          </View>
          <CircleButton Icon={Settings} color={c.textMuted} onPress={go("/settings")} />
        </View>

        {/* Hero */}
        <View className="gap-2">
          <View
            className="flex-row items-center gap-1.5 self-start rounded-full border border-sorteo-border bg-sorteo-surface2/30"
            style={{ paddingVertical: 6, paddingLeft: 10, paddingRight: 12 }}
          >
            <Dice5 size={14} color={c.gold} />
            <Text
              className="text-sorteo-text-muted"
              style={{ fontFamily: font.bodySemibold, fontSize: 12 }}
            >
              El resultado lo decide la suerte
            </Text>
          </View>
          <Text
            className="text-sorteo-text"
            style={{ fontFamily: font.displayBold, fontSize: 30, lineHeight: 34 }}
          >
            ¿Qué vamos a{"\n"}sortear hoy?
          </Text>
        </View>

        {/* Cards */}
        <View className="gap-3.5">
          <MenuCard
            colors={[c.coral, c.pink]}
            shadowColor={c.coral}
            Visual={Dices}
            title="Dados"
            subtitle="Lanza uno o varios dados"
            HintIcon={Smartphone}
            hint="Agita o toca"
            onPress={go("/dice")}
          />
          <MenuCard
            colors={[c.teal, c.primary]}
            shadowColor={c.teal}
            Visual={Disc3}
            title="Ruleta"
            subtitle="Gira y cae en el ganador"
            HintIcon={Users}
            hint="Participantes"
            onPress={go("/wheel")}
          />
        </View>

        {/* Más sorteos */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between px-0.5">
            <Text
              className="text-sorteo-text"
              style={{ fontFamily: font.displayBold, fontSize: 17 }}
            >
              Más sorteos
            </Text>
            <View
              className="flex-row items-center gap-1 rounded-full border border-sorteo-border bg-sorteo-surface2/40"
              style={{ paddingVertical: 4, paddingLeft: 8, paddingRight: 10 }}
            >
              <Hourglass size={12} color={c.gold} />
              <Text
                className="text-sorteo-text-muted"
                style={{ fontFamily: font.bodySemibold, fontSize: 11 }}
              >
                Pronto
              </Text>
            </View>
          </View>
          <View className="flex-row gap-3">
            {MORE.map(({ Icon, color, label, href }) => {
              const card = (
                <View className="gap-2.5 rounded-[18px] border border-sorteo-border bg-sorteo-surface p-3.5">
                  <View className="h-[38px] w-[38px] items-center justify-center rounded-xl bg-sorteo-surface2">
                    <Icon size={19} color={color} />
                  </View>
                  <Text
                    className="text-sorteo-text"
                    style={{ fontFamily: font.bodySemibold, fontSize: 13 }}
                  >
                    {label}
                  </Text>
                  <Text
                    className={href ? "text-sorteo-primary" : "text-sorteo-text-dim"}
                    style={{ fontFamily: href ? font.bodySemibold : font.body, fontSize: 11 }}
                  >
                    {href ? "Jugar" : "Pronto"}
                  </Text>
                </View>
              );
              return href ? (
                <Pressable key={label} className="flex-1" onPress={go(href)}>
                  {card}
                </Pressable>
              ) : (
                <View key={label} className="flex-1">
                  {card}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
