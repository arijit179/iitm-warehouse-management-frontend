import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { FormEvent, useEffect, useState } from "react";

import { ApiError, api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Role, User } from "../types";

export default function UsersPage() {
  const { user: current } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [form, setForm] = useState({ username: "", password: "", role: "auditor" as Exclude<Role, "admin"> });
  const [newPassword, setNewPassword] = useState("");

  const load = async () => {
    const data = await api.get<User[]>("/api/auth/users/");
    setUsers(data);
  };

  useEffect(() => {
    load().catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load users."));
  }, []);

  const createUser = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/api/auth/users/", form);
      setCreateOpen(false);
      setForm({ username: "", password: "", role: "auditor" });
      setNotice("User created.");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Create failed.");
    }
  };

  const resetPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!resetUser) return;
    setError("");
    try {
      await api.post(`/api/auth/users/${resetUser.id}/reset-password/`, { password: newPassword });
      setResetUser(null);
      setNewPassword("");
      setNotice("Password updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Reset failed.");
    }
  };

  const removeAccess = async (user: User) => {
    setError("");
    try {
      await api.delete(`/api/auth/users/${user.id}/`);
      setNotice(`${user.username} access removed.`);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Remove failed.");
    }
  };

  const changeRole = async (user: User, role: Exclude<Role, "admin">) => {
    try {
      await api.patch(`/api/auth/users/${user.id}/`, { role });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Role update failed.");
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2}>
        <Typography variant="h5">User administration</Typography>
        <Button variant="contained" onClick={() => setCreateOpen(true)}>
          Create user
        </Button>
      </Stack>
      <Typography color="text.secondary">
        Admins can create auditor or technician accounts, reset passwords, and remove access. Admin role cannot be
        assigned through this screen.
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}
      <Paper sx={{ overflow: "auto" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Username</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.username}</TableCell>
                <TableCell>
                  {user.role === "admin" ? (
                    user.role
                  ) : (
                    <TextField
                      select
                      size="small"
                      value={user.role}
                      onChange={(e) => changeRole(user, e.target.value as Exclude<Role, "admin">)}
                    >
                      <MenuItem value="auditor">auditor</MenuItem>
                      <MenuItem value="technician">technician</MenuItem>
                    </TextField>
                  )}
                </TableCell>
                <TableCell>{user.is_active ? "yes" : "no"}</TableCell>
                <TableCell>
                  <Button size="small" onClick={() => setResetUser(user)}>
                    Reset password
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    disabled={user.id === current?.id || !user.is_active}
                    onClick={() => removeAccess(user)}
                  >
                    Remove access
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth>
        <DialogTitle>Create user</DialogTitle>
        <form onSubmit={createUser}>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
              <TextField
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                helperText="At least 12 characters, no whitespace."
                required
              />
              <TextField
                select
                label="Role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as Exclude<Role, "admin"> })}
              >
                <MenuItem value="auditor">auditor</MenuItem>
                <MenuItem value="technician">technician</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={Boolean(resetUser)} onClose={() => setResetUser(null)} fullWidth>
        <DialogTitle>Reset password for {resetUser?.username}</DialogTitle>
        <form onSubmit={resetPassword}>
          <DialogContent>
            <TextField
              label="New password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setResetUser(null)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Stack>
  );
}
