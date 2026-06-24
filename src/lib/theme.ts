// Tokens del diseño (sorteos.pen). Tema oscuro morado, una sola fuente de verdad.
export const c = {
  bg: "#0E0B1E",
  bg2: "#161232",
  surface: "#1C1740",
  surface2: "#262052",
  border: "#332C63",
  primary: "#7C6CFF",
  primaryDeep: "#5A47E6",
  gold: "#FFCB57",
  goldDeep: "#F2A33C",
  coral: "#FF6B7A",
  pink: "#F65DD9",
  teal: "#2FE0C6",
  text: "#F6F4FF",
  textDim: "#6E6896",
  textMuted: "#A39EC9",
} as const;

export const radius = { md: 28, sm: 18 } as const;

// Familias cargadas en _layout.tsx (@expo-google-fonts).
export const font = {
  body: "Inter_500Medium",
  bodySemibold: "Inter_600SemiBold",
  bodyBold: "Inter_700Bold",
  display: "Sora_600SemiBold",
  displayBold: "Sora_700Bold",
} as const;
