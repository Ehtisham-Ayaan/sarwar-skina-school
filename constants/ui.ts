export const UI = {
  radius: {
    sm: 12,
    md: 16,
    lg: 20,
    pill: 999,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
  },
  colors: {
    border: "#D4D4D8",
    muted: "#71717A",
    surface: "#FFFFFF",
    softSurface: "#F4F4F5",
    accent: "#475569",
    accentSoft: "#E4E4E7",
    success: "#059669",
  },
  shadow: {
    card: {
      shadowColor: "#64748B",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 4,
    },
    canvas: {
      shadowColor: "#64748B",
      shadowOffset: { width: 0, height: 18 },
      shadowOpacity: 0.1,
      shadowRadius: 24,
      elevation: 8,
    },
  },
} as const;
