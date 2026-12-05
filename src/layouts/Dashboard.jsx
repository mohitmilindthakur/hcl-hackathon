import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  Toolbar,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Icon from "../components/Icon";
import { useAuth } from "../context/useAuth.js";
import { findNavItem, navigation } from "../navigation";

const DRAWER_WIDTH = 260;

function SideNav({ onNavigate }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <Box
        component={NavLink}
        to="/dashboard"
        onClick={onNavigate}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2.5,
          pt: 2.75,
          pb: 2.25,
          textDecoration: "none",
          color: "inherit"
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 1.5,
            bgcolor: "#C6A15B",
            color: "#1A2A22",
            display: "grid",
            placeItems: "center",
            fontFamily: '"Fraunces", Georgia, serif',
            fontWeight: 600,
            fontSize: 22,
            lineHeight: 1,
          }}
        >
          H
        </Box>
        <Box>
          <Typography
            sx={{
              fontFamily: '"Fraunces", Georgia, serif',
              fontSize: 18,
              color: "#F6F1E6",
              lineHeight: 1.1,
            }}
          >
            HCL Bank
          </Typography>
          <Typography
            sx={{
              mt: 0.4,
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#C6A15B",
            }}
          >
            Personal banking
          </Typography>
        </Box>
      </Box>

      <Typography
        sx={{
          px: 3,
          pt: 1,
          pb: 1,
          fontSize: 11,
          letterSpacing: "0.16em",
          color: "#8C9A90",
          fontWeight: 600,
        }}
      >
        Banking
      </Typography>

      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          px: 1.5

        }}
      >
        <List component="nav" aria-label="Primary" disablePadding>
          {navigation.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                py: 1.05,
                px: 1.5,
                color: "#D7D0C3",
                textDecoration: "none",
                gap: 1.4,
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.05)",
                },
                '&[aria-current="page"]': {
                  bgcolor: "rgba(198, 161, 91, 0.16)",
                  color: "#F8EDD4",
                  boxShadow: "inset 3px 0 0 #C6A15B",
                },
              }}
            >
              <Icon name={item.icon} />
              <Typography sx={{ fontSize: 14.5, fontWeight: 550 }}>
                {item.label}
              </Typography>
            </ListItemButton>
          ))}
        </List>
      </Box>

      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            border: "1px solid rgba(230, 214, 176, 0.22)",
            borderRadius: 2,
            p: 1.75,
          }}
        >
          <Typography sx={{ fontSize: 13, color: "#E8D7B0", fontWeight: 600 }}>
            Branch hours
          </Typography>
          <Typography
            sx={{ fontSize: 12.5, color: "#B7C0B6", mt: 0.6, lineHeight: 1.5 }}
          >
            Weekdays 10:00–16:00. Requests made after hours wait for the next
            working day.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function Header({ showMenu, onMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const item = findNavItem(location.pathname);
  const isAccountDetails = location.pathname.startsWith("/accounts/");
  const title =
    item?.title ?? (isAccountDetails ? "Account details" : "Beneficiaries");
  const subtitle =
    item?.subtitle ??
    (isAccountDetails
      ? "Account overview and recent activity"
      : "Accounts you pay often");

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(243, 239, 230, 0.88)",
        color: "text.primary",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Toolbar sx={{ minHeight: "76px !important", px: { xs: 2, md: 4 } }}>
        <Box
          sx={{
            maxWidth: 1080,
            mx: "auto",
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          {showMenu ? (
            <IconButton
              onClick={onMenu}
              aria-label="Open navigation"
              sx={{ color: "text.primary", ml: -0.5 }}
            >
              <Icon name="menu" />
            </IconButton>
          ) : null}

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              component="h1"
              noWrap
              sx={{
                fontFamily: '"Fraunces", Georgia, serif',
                fontSize: { xs: 22, md: 26 },
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
              }}
            >
              {title}
            </Typography>
            <Typography
              noWrap
              sx={{
                display: { xs: "none", sm: "block" },
                mt: 0.35,
                fontSize: 13,
                color: "text.secondary",
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Typography
            sx={{
              display: { xs: "none", md: "block" },
              fontSize: 13,
              color: "text.secondary",
              px: 1,
            }}
          >
            {today}
          </Typography>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1.25, pl: 0.5 }}
          >
            <Box
              sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}
            >
              <Typography
                sx={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2 }}
              >
                {user?.name || "Primary account"}
              </Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                {user?.customerId ? `ID: ${user.customerId}` : user?.email || "Savings ••4821"}
              </Typography>
            </Box>
            <Avatar
              component={NavLink}
              to="/profile"
              aria-label={user?.name ? `${user.name}, open profile` : "Open profile"}
              sx={{
                bgcolor: "primary.main",
                width: 38,
                height: 38,
                color: "#F6F1E6",
                textDecoration: "none",
              }}
            >
              <Icon name="user" size={18} />
            </Avatar>
            <Button
              variant="outlined"
              size="small"
              onClick={handleLogout}
              sx={{ ml: 0.5, borderColor: "divider", color: "text.primary" }}
            >
              Logout
            </Button>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default function DashboardLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const item = findNavItem(location.pathname);
    const title =
      item?.title ??
      (location.pathname.startsWith("/accounts/") ? "Account details" : null);
    document.title = title ? `${title} · HCL Bank` : "HCL Bank";
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: isMobile ? 0 : DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            bgcolor: "#10241C",
            color: "#E7E1D4",
            borderRight: "none",
          },
        }}
      >
        <SideNav onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Header showMenu={isMobile} onMenu={() => setMobileOpen(true)} />
        <Box
          component="main"
          sx={{ px: { xs: 2, md: 4 }, py: { xs: 2.5, md: 3.5 } }}
        >
          <Box sx={{ maxWidth: 1080, mx: "auto" }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
