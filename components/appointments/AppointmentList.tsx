"use client";

import {
  Alert,
  Box,
  Button,
  Divider,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import CalendarMonthRounded from "@mui/icons-material/CalendarMonthRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import { useTheme } from "@mui/material/styles";
import type { Appointment, Catalog, Status } from "@/lib/appointments";
import { copy, type Locale } from "@/lib/i18n";
import { AppointmentCards } from "./AppointmentCards";
import { AppointmentTable } from "./AppointmentTable";
import { visual } from "./theme";

export type AppointmentListProps = {
  appointments: Appointment[];
  filtered: Appointment[];
  catalog: Catalog | null;
  loading: boolean;
  loadError: boolean;
  search: string;
  status: Status | "all";
  locale: Locale;
  busyIds: string[];
  onSearchChange: (value: string) => void;
  onStatusChange: (status: Status | "all") => void;
  onRetry: () => void;
  onAdd: () => void;
  onClearFilters: () => void;
  onStatusUpdate: (item: Appointment, next: Status) => void;
  onCancel: (item: Appointment) => void;
};

export function AppointmentList({
  appointments,
  filtered,
  catalog,
  loading,
  loadError,
  search,
  status,
  locale,
  busyIds,
  onSearchChange,
  onStatusChange,
  onRetry,
  onAdd,
  onClearFilters,
  onStatusUpdate,
  onCancel,
}: AppointmentListProps) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("md"));
  const v = visual[theme.palette.mode];
  const t = copy[locale];
  return (
    <Paper
      sx={{
        border: "1px solid " + v.border,
        borderRadius: 3,
        boxShadow: v.shadow,
        overflow: "hidden",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          px: { xs: 2, sm: 2.5 },
          py: 2,
        }}
      >
        <Box>
          <Typography variant="h6">{t.appointmentList}</Typography>
          <Typography variant="body2" color="text.secondary">
            {loading
              ? t.loading
              : filtered.length +
                " " +
                (filtered.length === 1
                  ? t.appointmentCountOne
                  : t.appointmentCount)}
          </Typography>
        </Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          <TextField
            size="small"
            placeholder={t.search}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            slotProps={{
              htmlInput: { "aria-label": t.search },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ minWidth: { sm: 250 } }}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as Status | "all")}
              inputProps={{ "aria-label": t.filterStatus }}
            >
              <MenuItem value="all">{t.allStatuses}</MenuItem>
              {(Object.keys(t.status) as Status[]).map((key) => (
                <MenuItem key={key} value={key}>
                  {t.status[key]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Stack>
      <Divider />
      {loading ? (
        <Stack spacing={1.5} sx={{ p: 2.5 }}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} variant="rounded" height={64} />
          ))}
        </Stack>
      ) : loadError ? (
        <Box sx={{ textAlign: "center", p: 6 }}>
          <Alert severity="error" sx={{ maxWidth: 480, mx: "auto", mb: 2 }}>
            {t.loadFailed}
          </Alert>
          <Button startIcon={<RefreshRounded />} onClick={() => onRetry()}>
            {t.retry}
          </Button>
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8, px: 2 }}>
          <Box
            sx={{
              width: 62,
              height: 62,
              mx: "auto",
              mb: 2,
              borderRadius: 3,
              bgcolor: v.soft,
              display: "grid",
              placeItems: "center",
              color: v.primary,
            }}
          >
            <CalendarMonthRounded />
          </Box>
          <Typography variant="h6">
            {appointments.length === 0 ? t.emptyDay : t.emptyFilter}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
            {appointments.length === 0 ? t.emptyDayHint : t.emptyFilterHint}
          </Typography>
          {appointments.length === 0 ? (
            <Button
              variant="outlined"
              startIcon={<AddRounded />}
              onClick={() => onAdd()}
            >
              {t.addAppointment}
            </Button>
          ) : (
            <Button onClick={onClearFilters}>{t.clearFilters}</Button>
          )}
        </Box>
      ) : mobile ? (
        <AppointmentCards
          appointments={filtered}
          catalog={catalog}
          locale={locale}
          busyIds={busyIds}
          onStatusUpdate={onStatusUpdate}
          onCancel={onCancel}
        />
      ) : (
        <AppointmentTable
          appointments={filtered}
          catalog={catalog}
          locale={locale}
          busyIds={busyIds}
          onStatusUpdate={onStatusUpdate}
          onCancel={onCancel}
        />
      )}
    </Paper>
  );
}
