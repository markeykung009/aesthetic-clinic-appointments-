"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
} from "@mui/material";
import type { PaletteMode } from "@mui/material/styles";
import {
  bangkokDate,
  type Appointment,
  type Catalog,
  type Status,
} from "@/lib/appointments";
import { apiMessage, copy, type Locale } from "@/lib/i18n";
import { readApiResponse } from "@/lib/api-client";
import { AppointmentDrawer } from "./AppointmentDrawer";
import { AppointmentList } from "./AppointmentList";
import { Sidebar } from "./Sidebar";
import { MobileHeader } from "./MobileHeader";
import { PageHeader } from "./PageHeader";
import { DateNavigator } from "./DateNavigator";
import { StatusSummary } from "./StatusSummary";

export function AppointmentDashboard({
  mode,
  toggleMode,
  locale,
  toggleLocale,
}: {
  mode: PaletteMode;
  toggleMode: () => void;
  locale: Locale;
  toggleLocale: () => void;
}) {
  const t = copy[locale];
  const [date, setDate] = useState("");
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<{
    message: string;
    error: boolean;
  } | null>(null);
  const loadSequence = useRef(0);
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);
  useEffect(() => {
    setDate(bangkokDate());
  }, []);
  const notify = (message: string, error = false) =>
    setNotice({ message, error });
  const load = useCallback(async (selected: string) => {
    const sequence = ++loadSequence.current;
    setLoading(true);
    setLoadError(false);
    try {
      const [catalogResponse, appointmentsResponse] = await Promise.all([
        fetch("/api/catalog", { cache: "no-store" }),
        fetch("/api/appointments?date=" + selected, { cache: "no-store" }),
      ]);
      const [catalogData, appointmentData] = await Promise.all([
        readApiResponse<Catalog>(catalogResponse),
        readApiResponse<{ appointments: Appointment[] }>(appointmentsResponse),
      ]);
      if (sequence === loadSequence.current) {
        setCatalog(catalogData);
        setAppointments(appointmentData.appointments);
      }
    } catch {
      if (sequence === loadSequence.current) {
        setLoadError(true);
        setNotice({ message: copy[localeRef.current].loadFailed, error: true });
      }
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (date) void load(date);
  }, [date, load]);
  const filtered = useMemo(
    () =>
      appointments
        .filter((item) => status === "all" || item.status === status)
        .filter(
          (item) =>
            !search.trim() ||
            item.customerName
              .toLocaleLowerCase()
              .includes(search.trim().toLocaleLowerCase()) ||
            item.phone.includes(search.trim()),
        )
        .sort((a, b) => a.start.localeCompare(b.start)),
    [appointments, search, status],
  );
  const counts = {
    total: appointments.length,
    pending: appointments.filter((item) => item.status === "pending").length,
    confirmed: appointments.filter((item) => item.status === "confirmed")
      .length,
    arrived: appointments.filter((item) => item.status === "arrived").length,
  };
  const updateStatus = async (item: Appointment, next: Status) => {
    if (busyIds.includes(item.id)) return;
    const previous = item.status;
    setBusyIds((current) => [...current, item.id]);
    setAppointments((current) =>
      current.map((entry) =>
        entry.id === item.id ? { ...entry, status: next } : entry,
      ),
    );
    try {
      const response = await fetch("/api/appointments/" + item.id + "/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      await readApiResponse<{ appointment: Appointment }>(response);
      notify(t.updatedTo + " “" + t.status[next] + "”");
    } catch (error) {
      setAppointments((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, status: previous } : entry,
        ),
      );
      notify(apiMessage((error as { code?: string }).code, locale), true);
    } finally {
      setBusyIds((current) => current.filter((id) => id !== item.id));
    }
  };
  const created = (item: Appointment) => {
    if (item.start.slice(0, 10) === date)
      setAppointments((current) => [...current, item]);
    else setDate(item.start.slice(0, 10));
    setSearch("");
    setStatus("all");
  };
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        bgcolor: "background.default",
      }}
    >
      <Sidebar mode={mode} locale={locale} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <MobileHeader
          mode={mode}
          locale={locale}
          onModeChange={toggleMode}
          onLocaleChange={toggleLocale}
        />
        <Box
          component="main"
          sx={{
            maxWidth: 1440,
            mx: "auto",
            px: { xs: 2, sm: 3, lg: 5 },
            py: { xs: 3, sm: 4 },
          }}
        >
          <PageHeader
            mode={mode}
            locale={locale}
            onModeChange={toggleMode}
            onLocaleChange={toggleLocale}
            onAdd={() => setDrawerOpen(true)}
            addDisabled={!catalog}
          />
          <DateNavigator date={date} locale={locale} onDateChange={setDate} />
          {!loading && !loadError && (
            <StatusSummary
              counts={counts}
              status={status}
              mode={mode}
              locale={locale}
              onStatusChange={setStatus}
            />
          )}
          <AppointmentList
            appointments={appointments}
            filtered={filtered}
            catalog={catalog}
            loading={loading}
            loadError={loadError}
            search={search}
            status={status}
            locale={locale}
            busyIds={busyIds}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onRetry={() => void load(date)}
            onAdd={() => setDrawerOpen(true)}
            onClearFilters={() => {
              setSearch("");
              setStatus("all");
            }}
            onStatusUpdate={updateStatus}
            onCancel={setCancelTarget}
          />
        </Box>
      </Box>
      {catalog && (
        <AppointmentDrawer
          open={drawerOpen}
          close={() => setDrawerOpen(false)}
          catalog={catalog}
          appointments={appointments}
          selectedDate={date || bangkokDate()}
          created={created}
          notify={notify}
          locale={locale}
        />
      )}
      <Dialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        aria-labelledby="cancel-title"
      >
        <DialogTitle id="cancel-title">{t.cancelTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t.cancelDescriptionPrefix} {cancelTarget?.customerName}{" "}
            {t.cancelDescriptionSuffix}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelTarget(null)}>{t.goBack}</Button>
          <Button
            color="error"
            onClick={() => {
              if (cancelTarget) void updateStatus(cancelTarget, "cancelled");
              setCancelTarget(null);
            }}
          >
            {t.confirmCancel}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={!!notice}
        autoHideDuration={4500}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setNotice(null)}
          severity={notice?.error ? "error" : "success"}
          variant="filled"
        >
          {notice?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
