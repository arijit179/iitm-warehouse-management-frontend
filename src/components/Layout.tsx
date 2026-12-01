import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import MapIcon from "@mui/icons-material/Map";
import MenuIcon from "@mui/icons-material/Menu";
import PeopleIcon from "@mui/icons-material/People";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import {
  AppBar,
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Warehouse map", icon: <MapIcon />, show: true },
    { to: "/shuttle", label: "Shuttle", icon: <PrecisionManufacturingIcon />, show: true },
    { to: "/dashboard", label: "Auditor dashboard", icon: <DashboardIcon />, show: hasRole("admin", "auditor") },
    { to: "/users", label: "Users", icon: <PeopleIcon />, show: hasRole("admin") },
  ].filter((link) => link.show);

  const nav = (
    <List sx={{ width: 260, pt: 2 }}>
      {links.map((link) => (
        <ListItemButton
          key={link.to}
          component={NavLink}
          to={link.to}
          onClick={() => setOpen(false)}
          sx={{
            mx: 1,
            borderRadius: 1,
            "&.active": { bgcolor: "primary.main", color: "primary.contrastText" },
          }}
        >
          <ListItemIcon sx={{ color: "inherit" }}>{link.icon}</ListItemIcon>
          <ListItemText primary={link.label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <AppBar position="sticky">
        <Toolbar>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setOpen(true)} aria-label="Open navigation">
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Warehouse floor
          </Typography>
          {user && <Chip color="default" label={`${user.username} · ${user.role}`} sx={{ mr: 1, bgcolor: "white" }} />}
          <Button color="inherit" startIcon={<LogoutIcon />} onClick={logout}>
            Sign out
          </Button>
        </Toolbar>
      </AppBar>
      <Box display="flex" flex={1}>
        {!isMobile && (
          <Box component="nav" sx={{ borderRight: 1, borderColor: "divider", bgcolor: "background.paper" }}>
            {nav}
          </Box>
        )}
        <Drawer open={open} onClose={() => setOpen(false)}>
          {nav}
        </Drawer>
        <Box component="main" flex={1} p={{ xs: 2, md: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
