import { Box, Button, IconButton, Typography } from "@mui/material";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import DarkModeRounded from "@mui/icons-material/DarkModeRounded";
import LightModeRounded from "@mui/icons-material/LightModeRounded";
import type { PaletteMode } from "@mui/material/styles";
import { copy, type Locale } from "@/lib/i18n";
import { visual } from "./theme";

export function MobileHeader({
  mode,
  locale,
  onModeChange,
  onLocaleChange,
}: {
  mode: PaletteMode;
  locale: Locale;
  onModeChange: () => void;
  onLocaleChange: () => void;
}) {
  const v = visual[mode];
  const t = copy[locale];
  return (
    <Box
      component="header"
      sx={{
        display: { xs: "flex", md: "none" },
        alignItems: "center",
        gap: 1,
        px: 2,
        minHeight: 64,
        bgcolor: v.sidebar,
        color: "#FFFFFF",
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: "10px",
          bgcolor: v.pink,
          display: "grid",
          placeItems: "center",
          color: mode === "dark" ? v.sidebar : "#FFFFFF",
        }}
      >
        <AutoAwesomeRounded fontSize="small" aria-hidden="true" />
      </Box>
      <Typography sx={{ fontWeight: 800 }}>CLINIC DESK</Typography>
      <Button
        aria-label={locale === "th" ? t.switchToEnglish : t.switchToThai}
        onClick={onLocaleChange}
        sx={{ ml: "auto", minWidth: 48, color: "#FFFFFF" }}
      >
        {locale === "th" ? "EN" : "TH"}
      </Button>
      <IconButton
        aria-label={mode === "light" ? t.themeDarkAria : t.themeLightAria}
        aria-pressed={mode === "dark"}
        onClick={onModeChange}
        sx={{ color: "#FFFFFF" }}
      >
        {mode === "light" ? <DarkModeRounded /> : <LightModeRounded />}
      </IconButton>
    </Box>
  );
}
