"use client";

import {
  Button,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { Appointment, Status } from "@/lib/appointments";
import { copy, type Locale } from "@/lib/i18n";
import { colors } from "./theme";

export function StatusChip({
  status,
  locale,
}: {
  status: Status;
  locale: Locale;
}) {
  const mode = useTheme().palette.mode;
  return (
    <Chip
      size="small"
      label={copy[locale].status[status]}
      sx={{
        bgcolor: colors[mode][status].bg,
        color: colors[mode][status].color,
        fontWeight: 700,
        borderRadius: "8px",
        height: 29,
      }}
    />
  );
}
export function Actions({
  item,
  busy,
  change,
  cancel,
  locale,
}: {
  item: Appointment;
  busy: boolean;
  change: (item: Appointment, next: Status) => void;
  cancel: (item: Appointment) => void;
  locale: Locale;
}) {
  const t = copy[locale];
  if (item.status === "arrived" || item.status === "cancelled")
    return <Typography color="text.secondary">—</Typography>;
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
      <Button
        size="small"
        disabled={busy}
        onClick={() =>
          change(item, item.status === "pending" ? "confirmed" : "arrived")
        }
      >
        {busy ? (
          <CircularProgress size={16} />
        ) : item.status === "pending" ? (
          t.confirmAppointment
        ) : (
          t.markArrived
        )}
      </Button>
      <Button
        size="small"
        color="inherit"
        disabled={busy}
        onClick={() => cancel(item)}
      >
        {t.cancel}
      </Button>
    </Stack>
  );
}
