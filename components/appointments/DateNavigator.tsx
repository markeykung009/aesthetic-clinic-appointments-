import {
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ChevronLeftRounded from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded";
import { bangkokDate } from "@/lib/appointments";
import { copy, type Locale } from "@/lib/i18n";
import { addDays, dateLabel } from "./format";
import { visual } from "./theme";
import { useTheme } from "@mui/material/styles";

export function DateNavigator({
  date,
  locale,
  onDateChange,
}: {
  date: string;
  locale: Locale;
  onDateChange: (date: string) => void;
}) {
  const v = visual[useTheme().palette.mode];
  const t = copy[locale];
  return (
    <Paper
      sx={{
        p: { xs: 2, sm: 2.5 },
        mb: 2.5,
        border: "1px solid " + v.border,
        boxShadow: v.shadow,
        borderRadius: 3,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <IconButton
            aria-label={t.previousDay}
            onClick={() => onDateChange(addDays(date, -1))}
            disabled={!date}
          >
            <ChevronLeftRounded />
          </IconButton>
          <Box sx={{ minWidth: { xs: 150, sm: 210 }, textAlign: "center" }}>
            <Typography sx={{ fontWeight: 750 }}>
              {date ? dateLabel(date, locale) : t.loadingDate}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {date === bangkokDate() ? t.today : t.selectedDate}
            </Typography>
          </Box>
          <IconButton
            aria-label={t.nextDay}
            onClick={() => onDateChange(addDays(date, 1))}
            disabled={!date}
          >
            <ChevronRightRounded />
          </IconButton>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <TextField
            label={t.chooseDate}
            type="date"
            size="small"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: 170 }}
          />
          <Button
            size="small"
            onClick={() => onDateChange(bangkokDate())}
            disabled={date === bangkokDate()}
          >
            {t.today}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
