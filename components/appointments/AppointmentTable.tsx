import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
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

export function AppointmentTable({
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
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: v.tableHead }}>
            <TableCell>{t.dateTime}</TableCell>
            <TableCell>{t.customer}</TableCell>
            <TableCell>{t.treatment}</TableCell>
            <TableCell>{t.doctor}</TableCell>
            <TableCell>{t.statusLabel}</TableCell>
            <TableCell align="right">{t.manage}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {appointments.map((item) => (
            <TableRow
              key={item.id}
              hover
              sx={{ "&:hover": { bgcolor: v.rowHover } }}
            >
              <TableCell sx={{ whiteSpace: "nowrap" }}>
                <Typography sx={{ fontWeight: 700 }}>
                  {time(item.start)}–{time(item.end)}
                  {t.timeSuffix}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {dateLabel(item.start.slice(0, 10), locale)}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography sx={{ fontWeight: 700 }}>
                  {item.customerName}
                </Typography>
                <Typography
                  component="a"
                  href={"tel:" + item.phone}
                  variant="body2"
                  color="text.secondary"
                  sx={{ textDecoration: "none" }}
                >
                  {item.phone}
                </Typography>
              </TableCell>
              <TableCell>
                {
                  catalog?.treatments.find(
                    (entry) => entry.id === item.treatmentId,
                  )?.name
                }
              </TableCell>
              <TableCell>
                {
                  catalog?.doctors.find((entry) => entry.id === item.doctorId)
                    ?.name
                }
              </TableCell>
              <TableCell>
                <StatusChip status={item.status} locale={locale} />
              </TableCell>
              <TableCell align="right">
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Actions
                    item={item}
                    busy={busyIds.includes(item.id)}
                    change={onStatusUpdate}
                    cancel={onCancel}
                    locale={locale}
                  />
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
