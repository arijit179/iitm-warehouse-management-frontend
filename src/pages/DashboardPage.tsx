import { Alert, Card, CardContent, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ApiError, api } from "../api/client";
import type { DashboardData } from "../types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<DashboardData>("/api/dashboard/")
      .then(setData)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load dashboard."));
  }, []);

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Auditor dashboard</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {data && (
        <>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Card sx={{ flex: 1 }}>
              <CardContent>
                <Typography color="text.secondary">Occupied storage</Typography>
                <Typography variant="h4">{data.current.occupied}</Typography>
              </CardContent>
            </Card>
            <Card sx={{ flex: 1 }}>
              <CardContent>
                <Typography color="text.secondary">Free storage</Typography>
                <Typography variant="h4">{data.current.free}</Typography>
              </CardContent>
            </Card>
            <Card sx={{ flex: 1 }}>
              <CardContent>
                <Typography color="text.secondary">In-stock pallets</Typography>
                <Typography variant="h4">{data.pallets.length}</Typography>
              </CardContent>
            </Card>
          </Stack>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Occupancy over the past seven days
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                {data.history_definition}
              </Typography>
              <BoxChart history={data.history} />
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current pallets
              </Typography>
              {data.pallets.length === 0 && <Typography>No pallets in stock.</Typography>}
              {data.pallets.map((pallet) => (
                <Typography key={pallet.id} sx={{ py: 0.5 }}>
                  {pallet.location_code}: {pallet.pallet_number} · {pallet.item_name} · qty {pallet.quantity}
                </Typography>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </Stack>
  );
}

function BoxChart({ history }: { history: DashboardData["history"] }) {
  const points = history.map((row) => ({
    date: row.date.slice(5),
    occupied: row.occupied ?? 0,
    free: row.free ?? 0,
  }));
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[0, 24]} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="occupied" stroke="#c62828" name="Occupied" />
          <Line type="monotone" dataKey="free" stroke="#2e7d32" name="Free" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
