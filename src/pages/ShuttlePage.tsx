import BatteryChargingFullIcon from "@mui/icons-material/BatteryChargingFull";
import { Alert, Card, CardContent, LinearProgress, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";

import { ApiError, api } from "../api/client";
import type { ShuttleStatus } from "../types";

export default function ShuttlePage() {
  const [shuttle, setShuttle] = useState<ShuttleStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<ShuttleStatus>("/api/shuttle/")
      .then(setShuttle)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load shuttle status."));
  }, []);

  return (
    <Stack spacing={2} maxWidth={560}>
      <Typography variant="h5">Shuttle status</Typography>
      <Typography color="text.secondary">
        One shuttle serves A1 and the storage grid. Status and battery are stored in the database. Hardware control is
        out of scope.
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {shuttle && (
        <Card>
          <CardContent>
            <Typography variant="h6">{shuttle.identifier}</Typography>
            <Typography sx={{ mt: 1, textTransform: "capitalize" }}>Status: {shuttle.status}</Typography>
            <Stack direction="row" alignItems="center" gap={1} mt={2}>
              <BatteryChargingFullIcon color="success" />
              <Typography>Battery {shuttle.battery_percentage}%</Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={shuttle.battery_percentage}
              sx={{ mt: 1, height: 10, borderRadius: 1 }}
            />
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
