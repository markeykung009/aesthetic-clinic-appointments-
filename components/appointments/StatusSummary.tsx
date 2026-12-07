import { Paper, Stack, Typography } from "@mui/material";
import type { PaletteMode } from "@mui/material/styles";
import type { Status } from "@/lib/appointments";
import { copy, type Locale } from "@/lib/i18n";
import { colors, visual } from "./theme";

export function StatusSummary({
  counts,
  status,
  mode,
  locale,
  onStatusChange,
}: {
  counts: {
    total: number;
    pending: number;
    confirmed: number;
    arrived: number;
  };
  status: Status | "all";
  mode: PaletteMode;
  locale: Locale;
  onStatusChange: (status: Status | "all") => void;
}) {
  const v = visual[mode];
  const t = copy[locale];
  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{ mb: 2.5, overflowX: "auto", pb: 0.5 }}
    >
      {(
        [
          [t.all, counts.total, "all"],
          [t.status.pending, counts.pending, "pending"],
          [t.status.confirmed, counts.confirmed, "confirmed"],
          [t.status.arrived, counts.arrived, "arrived"],
        ] as const
      ).map(([label, count, value]) => (
        <Paper
          key={value}
          component="button"
          type="button"
          onClick={() => onStatusChange(value)}
          aria-pressed={status === value}
          sx={{
            textAlign: "left",
            px: 2.2,
            py: 1.6,
            minWidth: 142,
            flex: { xs: "0 0 auto", lg: 1 },
            border: "1.5px solid " + (status === value ? v.primary : v.border),
            bgcolor:
              status === value
                ? v.selected
                : value === "all"
                  ? v.soft
                  : colors[mode][value].bg,
            color: value === "all" ? v.primary : colors[mode][value].color,
            borderRadius: 3,
            cursor: "pointer",
            font: "inherit",
            transition:
              "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: v.shadow,
            },
            "&:focus-visible": {
              outline: "3px solid " + v.primary,
              outlineOffset: 2,
            },
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {label}
          </Typography>
          <Typography
            sx={{
              fontSize: "1.75rem",
              fontWeight: 800,
              lineHeight: 1.3,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {count}
          </Typography>
        </Paper>
      ))}
    </Stack>
  );
}
