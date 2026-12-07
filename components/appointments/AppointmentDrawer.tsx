"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import { useTheme } from "@mui/material/styles";
import {
  bangkokDate,
  endFor,
  validateAppointment,
  type Appointment,
  type AppointmentInput,
  type Catalog,
  type FieldErrors,
} from "@/lib/appointments";
import { apiMessage, copy, type Locale } from "@/lib/i18n";
import { readApiResponse } from "@/lib/api-client";
import { newForm, time } from "./format";
import { visual } from "./theme";

export function AppointmentDrawer({
  open,
  close,
  catalog,
  appointments,
  selectedDate,
  created,
  notify,
  locale,
}: {
  open: boolean;
  close: () => void;
  catalog: Catalog;
  appointments: Appointment[];
  selectedDate: string;
  created: (item: Appointment) => void;
  notify: (message: string, error?: boolean) => void;
  locale: Locale;
}) {
  const theme = useTheme();
  const v = visual[theme.palette.mode];
  const t = copy[locale];
  const mobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [form, setForm] = useState<AppointmentInput>(() =>
    newForm(bangkokDate()),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (open) {
      setForm(
        newForm(selectedDate < bangkokDate() ? bangkokDate() : selectedDate),
      );
      setErrors({});
    }
  }, [open, selectedDate]);
  useEffect(() => {
    setErrors({});
  }, [locale]);
  const treatment = catalog.treatments.find(
    (item) => item.id === form.treatmentId,
  );
  const end =
    treatment && !Number.isNaN(new Date(form.start).getTime())
      ? endFor(form.start, treatment.durationMin)
      : "";
  const change = (field: keyof AppointmentInput, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "doctorId" || field === "treatmentId"
        ? { start: undefined }
        : {}),
    }));
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateAppointment(
      form,
      catalog,
      appointments,
      new Date(),
      locale,
    );
    const nextErrors = { ...result.fields };
    if (result.conflict) nextErrors.start = t.validation.conflict;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await readApiResponse<{ appointment: Appointment }>(
        response,
      );
      created(data.appointment);
      close();
      notify(t.created);
    } catch (error) {
      const detail = error as { code?: string; fields?: FieldErrors };
      if (detail.code === "TIME_CONFLICT")
        setErrors({ start: t.validation.conflict });
      else if (detail.fields) {
        const currentErrors = validateAppointment(
          form,
          catalog,
          appointments,
          new Date(),
          locale,
        ).fields;
        setErrors(
          Object.fromEntries(
            Object.keys(detail.fields).map((key) => [
              key,
              currentErrors[key as keyof FieldErrors] || t.validation.generic,
            ]),
          ) as FieldErrors,
        );
      }
      notify(apiMessage(detail.code, locale), true);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={saving ? undefined : close}
      slotProps={{
        paper: { sx: { width: mobile ? "100%" : 500, maxWidth: "100vw" } },
      }}
    >
      <Box
        component="form"
        onSubmit={submit}
        sx={{ display: "flex", flexDirection: "column", height: "100%" }}
      >
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            alignItems: "start",
            px: 3,
            pt: 3,
            pb: 2,
          }}
        >
          <Box>
            <Typography variant="h6">{t.addAppointment}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t.drawerHint}
            </Typography>
          </Box>
          <IconButton
            aria-label={t.closeForm}
            onClick={close}
            disabled={saving}
          >
            <CloseRounded />
          </IconButton>
        </Stack>
        <Divider />
        <Stack spacing={2.5} sx={{ px: 3, py: 3, overflowY: "auto", flex: 1 }}>
          <TextField
            label={t.customerName}
            required
            fullWidth
            value={form.customerName}
            onChange={(e) => change("customerName", e.target.value)}
            error={!!errors.customerName}
            helperText={errors.customerName}
          />
          <TextField
            label={t.phone}
            required
            fullWidth
            slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 10 } }}
            value={form.phone}
            onChange={(e) => change("phone", e.target.value)}
            error={!!errors.phone}
            helperText={errors.phone}
          />
          <TextField
            select
            label={t.treatment}
            required
            fullWidth
            value={form.treatmentId}
            onChange={(e) => change("treatmentId", e.target.value)}
            error={!!errors.treatmentId}
            helperText={errors.treatmentId}
          >
            {catalog.treatments.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name} · {item.durationMin} {t.minutes}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label={t.doctor}
            required
            fullWidth
            value={form.doctorId}
            onChange={(e) => change("doctorId", e.target.value)}
            error={!!errors.doctorId}
            helperText={errors.doctorId}
          >
            {catalog.doctors.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label={t.date}
              type="date"
              fullWidth
              required
              value={form.start.slice(0, 10)}
              onChange={(e) =>
                change(
                  "start",
                  e.target.value + "T" + time(form.start) + ":00+07:00",
                )
              }
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: bangkokDate() },
              }}
              error={!!errors.start}
              helperText={errors.start}
            />
            <TextField
              label={t.startTime}
              type="time"
              fullWidth
              required
              value={time(form.start)}
              onChange={(e) =>
                change(
                  "start",
                  form.start.slice(0, 10) + "T" + e.target.value + ":00+07:00",
                )
              }
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.start}
              helperText={errors.start || t.openingTimeHint}
            />
          </Stack>
          <Paper
            variant="outlined"
            sx={{ p: 2, bgcolor: v.soft, borderColor: v.border }}
          >
            <Typography variant="body2" color="text.secondary">
              {t.estimatedEnd}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>
              {end
                ? time(end) +
                  t.timeSuffix +
                  " · " +
                  treatment?.durationMin +
                  " " +
                  t.minutes
                : t.chooseTreatment}
            </Typography>
          </Paper>
          <TextField
            label={t.note}
            fullWidth
            multiline
            minRows={3}
            value={form.note}
            onChange={(e) => change("note", e.target.value)}
            placeholder={t.notePlaceholder}
          />
        </Stack>
        <Divider />
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ p: 3, justifyContent: "flex-end" }}
        >
          <Button color="inherit" onClick={close} disabled={saving}>
            {t.close}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            startIcon={
              saving ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <AddRounded />
              )
            }
          >
            {t.save}
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
}
