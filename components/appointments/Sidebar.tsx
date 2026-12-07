import { Box, Stack, Typography } from "@mui/material";
import CalendarMonthRounded from "@mui/icons-material/CalendarMonthRounded";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import type { PaletteMode } from "@mui/material/styles";
import { copy, type Locale } from "@/lib/i18n";
import { visual } from "./theme";

export function Sidebar({
  mode,
  locale,
}: {
  mode: PaletteMode;
  locale: Locale;
}) {
  const v = visual[mode];
  const t = copy[locale];
  return (
    <Box
      component="aside"
      sx={{
        width: 238,
        bgcolor: v.sidebar,
        color: "#FFFFFF",
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        p: 2.5,
        flexShrink: 0,
      }}
    >
      <Stack direction="row" spacing={1.3} sx={{ alignItems: "center", mb: 5 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: "12px",
            bgcolor: v.pink,
            display: "grid",
            placeItems: "center",
            color: mode === "dark" ? v.sidebar : "#FFFFFF",
          }}
        >
          <AutoAwesomeRounded fontSize="small" aria-hidden="true" />
        </Box>
        <Box>
          <Typography
            sx={{ fontWeight: 850, lineHeight: 1.1, letterSpacing: ".015em" }}
          >
            CLINIC DESK
          </Typography>
          <Typography variant="caption" sx={{ color: v.sidebarMuted }}>
            {t.systemName}
          </Typography>
        </Box>
      </Stack>
      <Box
        sx={{
          bgcolor: "rgba(255,255,255,0.13)",
          borderRadius: 2.5,
          color: "#FFFFFF",
          px: 1.7,
          py: 1.4,
          display: "flex",
          alignItems: "center",
          gap: 1.4,
          fontWeight: 750,
        }}
      >
        <CalendarMonthRounded fontSize="small" aria-hidden="true" />{" "}
        {t.navAppointments}
      </Box>
      <Box
        sx={{
          mt: "auto",
          p: 2,
          borderRadius: 3,
          bgcolor: "rgba(255,255,255,0.08)",
        }}
      >
        <Typography variant="caption" sx={{ color: v.sidebarMuted }}>
          {t.openingHours}
        </Typography>
        <Typography sx={{ fontWeight: 700 }}>{t.everyDay}</Typography>
      </Box>
    </Box>
  );
}
