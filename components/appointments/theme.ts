import { createTheme, type PaletteMode } from "@mui/material/styles";
import type { Status } from "@/lib/appointments";

export const visual = {
  light: {
    canvas: "#F8F6FC",
    paper: "#FFFFFF",
    ink: "#241A38",
    muted: "#625A72",
    border: "#E8E1F0",
    primary: "#7139C6",
    onPrimary: "#FFFFFF",
    pink: "#B82D67",
    sidebar: "#25143F",
    sidebarMuted: "#D2C2E6",
    soft: "#F2EBFC",
    selected: "#E9DAFC",
    tableHead: "#F8F4FC",
    rowHover: "#FBF8FF",
    avatar: "#EADDFC",
    hero: "linear-gradient(115deg, #F2E7FF 0%, #FFF0F5 58%, #F9F3FF 100%)",
    shadow: "0 12px 36px rgba(51, 29, 80, 0.07)",
  },
  dark: {
    canvas: "#12101B",
    paper: "#201B2C",
    ink: "#F8F4FF",
    muted: "#C8BDD7",
    border: "#40374D",
    primary: "#C5A6FF",
    onPrimary: "#211334",
    pink: "#FF94C1",
    sidebar: "#171221",
    sidebarMuted: "#D8C9E7",
    soft: "#302442",
    selected: "#493363",
    tableHead: "#292238",
    rowHover: "#2A2339",
    avatar: "#493363",
    hero: "linear-gradient(115deg, #39254D 0%, #342436 58%, #28203D 100%)",
    shadow: "0 16px 40px rgba(0, 0, 0, 0.2)",
  },
} as const;
export const createAppTheme = (mode: PaletteMode) => {
  const v = visual[mode];
  return createTheme({
    palette: {
      mode,
      primary: { main: v.primary, contrastText: v.onPrimary },
      secondary: { main: v.pink },
      background: { default: v.canvas, paper: v.paper },
      text: { primary: v.ink, secondary: v.muted },
      divider: v.border,
      error: { main: mode === "dark" ? "#FF8F9F" : "#B62E56" },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"Noto Sans Thai", "Sarabun", Arial, sans-serif',
      h4: { fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.025em" },
      h6: { fontSize: "1.08rem", fontWeight: 750 },
      button: { textTransform: "none", fontWeight: 700 },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 11,
            minHeight: 44,
            transition:
              "background-color 180ms ease, box-shadow 180ms ease, transform 180ms ease",
          },
          contained: {
            boxShadow:
              mode === "dark"
                ? "0 6px 18px rgba(147, 96, 223, 0.22)"
                : "0 6px 18px rgba(113, 57, 198, 0.2)",
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { backgroundColor: v.paper, borderRadius: 11 },
        },
      },
      MuiTableCell: {
        styleOverrides: { root: { borderBottomColor: v.border } },
      },
      MuiIconButton: {
        styleOverrides: { root: { minWidth: 44, minHeight: 44 } },
      },
    },
  });
};
export const colors: Record<
  PaletteMode,
  Record<Status, { color: string; bg: string }>
> = {
  light: {
    pending: { color: "#7F4F04", bg: "#FFF1CE" },
    confirmed: { color: "#0E6554", bg: "#DDF5EB" },
    arrived: { color: "#2455A8", bg: "#E6EFFF" },
    cancelled: { color: "#596070", bg: "#EEF0F5" },
  },
  dark: {
    pending: { color: "#FFE0A0", bg: "#4B381D" },
    confirmed: { color: "#A3EBD4", bg: "#1C4038" },
    arrived: { color: "#BBD3FF", bg: "#263B5D" },
    cancelled: { color: "#D8D2E3", bg: "#3B3545" },
  },
};
