import { Avatar, Box, Divider, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { Appointment, Catalog, Status } from "@/lib/appointments";
import { copy, type Locale } from "@/lib/i18n";
import { Actions, StatusChip } from "./AppointmentStatus";
import { dateLabel, time } from "./format";
import { visual } from "./theme";

type AppointmentRowsProps = {
  appointments: Appointment[];
  catalog: Catalog | null;
  locale: Locale;
  busyIds: string[];
  onStatusUpdate: (item: Appointment, next: Status) => void;
  onCancel: (item: Appointment) => void;
};

export function AppointmentCards({
  appointments,
  catalog,
  locale,
  busyIds,
  onStatusUpdate,
  onCancel,
}: AppointmentRowsProps) {
  const v = visual[useTheme().palette.mode];
  const t = copy[locale];
  return (
    <Stack divider={<Divider />}>
      {appointments.map((item) => (
        <Box key={item.id} sx={{ p: 2.2 }}>
          <Stack
            direction="row"
            spacing={1}
            sx={{
              justifyContent: "space-between",
              alignItems: "start",
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 750, fontSize: "1.12rem" }}>
                {time(item.start)}–{time(item.end)}
                {t.timeSuffix}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dateLabel(item.start.slice(0, 10), locale)}
              </Typography>
            </Box>
            <StatusChip status={item.status} locale={locale} />
          </Stack>
          <Stack
            direction="row"
            spacing={1.3}
            sx={{ alignItems: "center", mt: 2 }}
          >
            <Avatar
              sx={{
                width: 38,
                height: 38,
                bgcolor: v.avatar,
                color: v.primary,
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              {item.customerName.slice(0, 1)}
            </Avatar>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>
                {item.customerName}
              </Typography>
              <Typography
                component="a"
                href={"tel:" + item.phone}
                variant="body2"
                color="text.secondary"
                sx={{
                  textDecoration: "none",
                  "&:hover": { color: v.primary },
                }}
              >
                {item.phone}
              </Typography>
            </Box>
          </Stack>
          <Typography variant="body2" sx={{ mt: 1.5 }}>
            {
              catalog?.treatments.find((entry) => entry.id === item.treatmentId)
                ?.name
            }{" "}
            ·{" "}
            {catalog?.doctors.find((entry) => entry.id === item.doctorId)?.name}
          </Typography>
          {item.note && (
            <Typography variant="caption" color="text.secondary">
              {t.notePrefix}: {item.note}
            </Typography>
          )}
          <Box sx={{ mt: 1.2 }}>
            <Actions
              item={item}
              busy={busyIds.includes(item.id)}
              change={onStatusUpdate}
              cancel={onCancel}
              locale={locale}
            />
          </Box>
        </Box>
      ))}
    </Stack>
  );
}
