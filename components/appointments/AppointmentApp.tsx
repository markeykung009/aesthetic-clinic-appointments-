"use client";

import { useEffect, useMemo, useState } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import type { PaletteMode } from "@mui/material/styles";
import { copy, type Locale } from "@/lib/i18n";
import { AppointmentDashboard } from "./AppointmentDashboard";
import { createAppTheme } from "./theme";

export function AppointmentApp() {
  const [mode, setMode] = useState<PaletteMode>("light");
  const [locale, setLocale] = useState<Locale>("th");
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem("clinic-desk-theme");
    } catch {
      /* use system preference */
    }
    setMode(
      saved === "light" || saved === "dark"
        ? saved
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
    );
    try {
      const savedLocale = window.localStorage.getItem("clinic-desk-language");
      if (savedLocale === "th" || savedLocale === "en") setLocale(savedLocale);
    } catch {
      /* default to Thai */
    }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = copy[locale].pageTitle;
  }, [locale]);
  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const toggleMode = () =>
    setMode((current) => {
      const next = current === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem("clinic-desk-theme", next);
      } catch {
        /* theme still changes for this session */
      }
      return next;
    });
  const toggleLocale = () =>
    setLocale((current) => {
      const next = current === "th" ? "en" : "th";
      try {
        window.localStorage.setItem("clinic-desk-language", next);
      } catch {
        /* language still changes for this session */
      }
      return next;
    });
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppointmentDashboard
        mode={mode}
        toggleMode={toggleMode}
        locale={locale}
        toggleLocale={toggleLocale}
      />
    </ThemeProvider>
  );
}
