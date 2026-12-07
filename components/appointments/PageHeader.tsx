import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import DarkModeRounded from "@mui/icons-material/DarkModeRounded";
import LightModeRounded from "@mui/icons-material/LightModeRounded";
import LanguageRounded from "@mui/icons-material/LanguageRounded";
import type { PaletteMode } from "@mui/material/styles";
import { copy, type Locale } from "@/lib/i18n";
import { visual } from "./theme";

export function PageHeader({
  mode,
  locale,
  onModeChange,
  onLocaleChange,
  onAdd,
  addDisabled,
}: {
  mode: PaletteMode;
  locale: Locale;
  onModeChange: () => void;
  onLocaleChange: () => void;
  onAdd: () => void;
  addDisabled: boolean;
}) {
  const v = visual[mode];
  const t = copy[locale];
  return (
    <Paper
      sx={{
        mb: 3,
        p: { xs: 2.5, sm: 3.5 },
        borderRadius: 4,
        background: v.hero,
        border: "1px solid " + v.border,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          position: "relative",
          zIndex: 1,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            {t.navAppointments}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.6 }}>
            {t.pageDescription}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Button
            variant="outlined"
            startIcon={<LanguageRounded />}
            onClick={onLocaleChange}
            aria-label={locale === "th" ? t.switchToEnglish : t.switchToThai}
            sx={{
              display: { xs: "none", md: "inline-flex" },
              bgcolor: v.paper,
              flexShrink: 0,
            }}
          >
            {locale === "th" ? "EN" : "ไทย"}
          </Button>
          <Button
            variant="outlined"
            startIcon={
              mode === "light" ? <DarkModeRounded /> : <LightModeRounded />
            }
            aria-pressed={mode === "dark"}
            onClick={onModeChange}
            sx={{
              display: { xs: "none", md: "inline-flex" },
              bgcolor: v.paper,
              flexShrink: 0,
            }}
          >
            {mode === "light" ? t.themeDark : t.themeLight}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={onAdd}
            disabled={addDisabled}
            sx={{ px: 2.3, flex: { xs: 1, sm: "0 0 auto" } }}
          >
            {t.addAppointment}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
