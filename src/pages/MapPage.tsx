import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { ApiError, api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { LocationCell, WarehouseMap } from "../types";

const COLUMNS = ["A", "B", "C", "D", "E"];
const ROWS = [1, 2, 3, 4, 5];

export default function MapPage() {
  const { hasRole } = useAuth();
  const canOperate = hasRole("admin", "technician");
  const [map, setMap] = useState<WarehouseMap | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<LocationCell | null>(null);
  const [loadOpen, setLoadOpen] = useState(false);
  const [loadForm, setLoadForm] = useState({
    pallet_number: "",
    barcode: "",
    item_name: "",
    quantity: "1",
    destination: "",
  });
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const data = await api.get<WarehouseMap>("/api/warehouse/map/");
    setMap(data);
  }, []);

  useEffect(() => {
    refresh().catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load map."));
    const timer = window.setInterval(() => {
      refresh().catch(() => undefined);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const byCode = useMemo(() => {
    const lookup = new Map<string, LocationCell>();
    map?.locations.forEach((cell) => lookup.set(cell.code, cell));
    return lookup;
  }, [map]);

  const freeDestinations = useMemo(
    () => map?.locations.filter((cell) => cell.kind === "storage" && !cell.occupied).map((cell) => cell.code) ?? [],
    [map],
  );

  const onLoad = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api.post<WarehouseMap>("/api/warehouse/load/", {
        pallet_number: loadForm.pallet_number,
        barcode: loadForm.barcode,
        item_name: loadForm.item_name,
        quantity: Number(loadForm.quantity),
        destination: loadForm.destination,
      });
      setMap(data);
      setNotice(data.message || "Pallet loaded.");
      setLoadOpen(false);
      setLoadForm({ pallet_number: "", barcode: "", item_name: "", quantity: "1", destination: "" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Load failed.");
    } finally {
      setBusy(false);
    }
  };

  const onUnload = async (code: string) => {
    setBusy(true);
    setError("");
    try {
      const data = await api.post<WarehouseMap>("/api/warehouse/unload/", { location: code });
      setMap(data);
      setNotice(data.message || "Pallet unloaded.");
      setSelected(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2}>
        <Box>
          <Typography variant="h5">Warehouse map</Typography>
          <Typography color="text.secondary">
            5×5 floor. A1 is the transfer point. Storage cells hold one pallet. Map refreshes about every four seconds.
          </Typography>
        </Box>
        {canOperate && (
          <Button
            variant="contained"
            onClick={() => {
              setLoadForm((current) => ({ ...current, destination: freeDestinations[0] || "" }));
              setLoadOpen(true);
            }}
            disabled={!freeDestinations.length}
          >
            Load pallet
          </Button>
        )}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction="row" gap={1} flexWrap="wrap">
        <Chip label="Free storage" sx={{ bgcolor: "#e8f5e9", border: "1px solid #2e7d32" }} />
        <Chip label="Occupied storage" sx={{ bgcolor: "#ffebee", border: "1px solid #c62828" }} />
        <Chip label="Transfer point A1" sx={{ bgcolor: "#e3f2fd", border: "2px dashed #0f4c81" }} />
        {map && (
          <Chip
            color="primary"
            variant="outlined"
            label={`${map.counts.occupied} occupied · ${map.counts.free} free of ${map.counts.storage_total}`}
          />
        )}
      </Stack>

      <Paper sx={{ p: { xs: 1, sm: 2 }, overflow: "auto" }}>
        <Box
          display="grid"
          gridTemplateColumns="40px repeat(5, minmax(88px, 1fr))"
          gap={1}
          role="grid"
          aria-label="Warehouse floor"
        >
          <Box />
          {COLUMNS.map((column) => (
            <Typography key={column} align="center" fontWeight={700}>
              {column}
            </Typography>
          ))}
          {ROWS.map((row) => (
            <Box key={`row-${row}`} display="contents">
              <Typography align="center" fontWeight={700} sx={{ alignSelf: "center" }}>
                {row}
              </Typography>
              {COLUMNS.map((column) => {
                const code = `${column}${row}`;
                const cell = byCode.get(code);
                const isTransfer = cell?.kind === "transfer";
                const occupied = Boolean(cell?.occupied);
                const label = isTransfer ? "Transfer · empty" : occupied ? "Occupied" : "Free";
                return (
                  <Button
                    key={code}
                    role="gridcell"
                    aria-label={`${code} ${label}${cell?.pallet ? ` pallet ${cell.pallet.pallet_number}` : ""}`}
                    onClick={() => cell && setSelected(cell)}
                    sx={{
                      minHeight: { xs: 72, sm: 96 },
                      border: isTransfer ? "2px dashed #0f4c81" : occupied ? "1px solid #c62828" : "1px solid #2e7d32",
                      bgcolor: isTransfer ? "#e3f2fd" : occupied ? "#ffebee" : "#e8f5e9",
                      color: "text.primary",
                      textTransform: "none",
                      display: "flex",
                      flexDirection: "column",
                      gap: 0.5,
                    }}
                  >
                    <Typography fontWeight={700}>{code}</Typography>
                    <Typography variant="caption">{label}</Typography>
                    {cell?.pallet && (
                      <Typography variant="caption" noWrap width="100%">
                        {cell.pallet.pallet_number}
                      </Typography>
                    )}
                  </Button>
                );
              })}
            </Box>
          ))}
        </Box>
      </Paper>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>{selected?.code} details</DialogTitle>
        <DialogContent>
          {selected?.kind === "transfer" && (
            <Typography>
              A1 is the inbound/outbound transfer point. Pallets are not stored here. Load palletizes at A1 and the
              shuttle immediately places the pallet in a storage cell. Unload returns a pallet through A1 and removes it
              from stock.
            </Typography>
          )}
          {selected?.kind === "storage" && !selected.occupied && <Typography>This storage location is free.</Typography>}
          {selected?.pallet && (
            <Stack spacing={1} mt={1}>
              <Typography>Pallet: {selected.pallet.pallet_number}</Typography>
              <Typography>Barcode: {selected.pallet.barcode}</Typography>
              <Typography>Item: {selected.pallet.item_name}</Typography>
              <Typography>Quantity: {selected.pallet.quantity}</Typography>
              <Typography>Loaded at: {new Date(selected.pallet.loaded_at).toLocaleString()}</Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          {canOperate && selected?.occupied && (
            <Button color="error" disabled={busy} onClick={() => selected && onUnload(selected.code)}>
              Unload
            </Button>
          )}
          <Button onClick={() => setSelected(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={loadOpen} onClose={() => setLoadOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Load pallet</DialogTitle>
        <Box component="form" onSubmit={onLoad}>
          <DialogContent>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Palletization is recorded at A1, then the shuttle transfers the pallet to the chosen free storage location.
            </Typography>
            <Stack spacing={2}>
              <TextField
                label="Pallet number"
                value={loadForm.pallet_number}
                onChange={(e) => setLoadForm({ ...loadForm, pallet_number: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Barcode"
                value={loadForm.barcode}
                onChange={(e) => setLoadForm({ ...loadForm, barcode: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Item / product name"
                value={loadForm.item_name}
                onChange={(e) => setLoadForm({ ...loadForm, item_name: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Quantity"
                type="number"
                inputProps={{ min: 1 }}
                value={loadForm.quantity}
                onChange={(e) => setLoadForm({ ...loadForm, quantity: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Destination"
                select
                SelectProps={{ native: true }}
                value={loadForm.destination}
                onChange={(e) => setLoadForm({ ...loadForm, destination: e.target.value })}
                required
                fullWidth
                inputProps={{ id: "destination" }}
                InputLabelProps={{ htmlFor: "destination" }}
              >
                <option value="">Select a free cell</option>
                {freeDestinations.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setLoadOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busy}>
              Submit load
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar open={Boolean(notice)} autoHideDuration={4000} onClose={() => setNotice("")} message={notice} />
    </Stack>
  );
}
