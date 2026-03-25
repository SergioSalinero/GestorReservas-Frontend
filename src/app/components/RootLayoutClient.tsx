"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  CssBaseline,
  useMediaQuery,
  useTheme,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { useRouter } from "next/navigation";
import MenuIcon from "@mui/icons-material/Menu";
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CustomersOutlinedIcon from '@mui/icons-material/PeopleOutline';
import ServicesOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import EmployeeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

import { GET_LOCAL_NAME } from "@/app/utils/config";

const topNavButtons = [
  //{ label: "Inicio", route: "/DashboardPage" },
  { label: "Reservas", route: "/ReservationPage" },
  { label: "Clientes", route: "/CustomerPage" },
  { label: "Servicios", route: "/ServicePage" },
  {
    label: "Empleados", menu: true, submenu: [
      { label: "Empleados", route: "/EmployeePage" },
      { label: "Horarios de empleados", route: "/EmployeeSchedulesPage" },
      { label: "Ausencias/Vacaciones", route: "/EmployeeAbsencePage" },
    ]
  },
  { label: "Horarios", icon: <CalendarMonthOutlinedIcon />, route: "/SchedulesPage" },
  { label: "Soporte", route: "/SupportPage" },
];

// Botones principales en la barra inferior móvil
const mobileNavButtons = [
  //{ label: "Inicio", icon: <HomeOutlinedIcon />, route: "/DashboardPage" },
  { label: "Reservas", icon: <AssignmentOutlinedIcon />, route: "/ReservationPage" },
  { label: "Clientes", icon: <CustomersOutlinedIcon />, route: "/CustomerPage" },
  { label: "Empleados", icon: <EmployeeOutlinedIcon />, route: "/EmployeePage", hasMenu: true },
  { label: "Menú", icon: <MenuIcon />, menu: true }, // Este abre el menú
];

// Opciones del menú "Más"
const mobileMenuOptions = [
  //{ label: "Empleados", icon: <EmployeeOutlinedIcon />, route: "/EmployeePage" },
  { label: "Servicios", icon: <ServicesOutlinedIcon />, route: "/ServicePage" },
  { label: "Horarios", icon: <CalendarMonthOutlinedIcon />, route: "/SchedulesPage" },
  { label: "Soporte", icon: <HelpOutlineIcon />, route: "/SupportPage" },
];

export default function RootLayoutClient({ children }: { children: React.ReactNode }) {
  const [localName, setLocalName] = useState("");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const router = useRouter();
  const [bottomNavValue, setBottomNavValue] = useState(0);
  const [currentPath, setCurrentPath] = useState("");

  // Estado para el menú
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(menuAnchorEl);

  // Estado para el menú de Empleados (desktop)
  const [employeeMenuAnchorEl, setEmployeeMenuAnchorEl] = useState<null | HTMLElement>(null);
  const employeeMenuOpen = Boolean(employeeMenuAnchorEl);

  // Estado para el menú de Empleados (mobile)
  const [mobileEmployeeMenuAnchorEl, setMobileEmployeeMenuAnchorEl] = useState<null | HTMLElement>(null);
  const mobileEmployeeMenuOpen = Boolean(mobileEmployeeMenuAnchorEl);

  useEffect(() => {
    const storedToken = localStorage.getItem('accessToken');
    if (!storedToken) {
      router.push('/LoginPage');
      return;
    }
    const fetchData = async () => {
      try {
        const response = await fetch(GET_LOCAL_NAME, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${storedToken}`,
          },
          cache: "no-store"
        });
        if (response.status === 401) {
          router.push('/LoginPage');
          return;
        }
        else {
          if (!response.ok) throw new Error("Error: GET_LOCAL_NAME");
          const jsonResponse = await response.json();
          setLocalName(jsonResponse.localName);
        }
      } catch (error) {
        console.error("Error fetching data", error);
      }
    };
    fetchData();
  }, []);

  // Determina el valor del BottomNavigation según la ruta actual
  useEffect(() => {
    const path = window.location.pathname;
    setCurrentPath(path);
    const idx = mobileNavButtons.findIndex(btn => btn.route === path);
    setBottomNavValue(idx === -1 ? 0 : idx);
  }, [router]);

  // Maneja el click en el botón "Menú"
  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  // Maneja el click en el botón "Empleados"
  const handleEmployeeMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setEmployeeMenuAnchorEl(event.currentTarget);
  };

  // Maneja la selección de una opción del menú
  const handleMenuItemClick = (route: string) => {
    setMenuAnchorEl(null);
    router.push(route);
  };

  // Maneja la selección de una opción del menú de Empleados
  const handleEmployeeMenuItemClick = (route: string) => {
    setEmployeeMenuAnchorEl(null);
    router.push(route);
  };

  // Maneja la selección de una opción del menú de Empleados móvil
  const handleMobileEmployeeMenuItemClick = (route: string) => {
    setMobileEmployeeMenuAnchorEl(null);
    router.push(route);
  };

  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <Box>
        <Box sx={{ display: "flex", flexDirection: "column", backgroundColor: "#f1f1f1ff", minHeight: "100vh" }}>
          <CssBaseline />

          {/* AppBar superior con botones de navegación */}
          <AppBar position="fixed" elevation={0} sx={{ zIndex: theme.zIndex.drawer + 1, backgroundColor: "#262627ff" }}>
            <Toolbar disableGutters sx={{ minHeight: { xs: 45, sm: 45 } }}>
              <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 1 }}>
                  <Image
                    src="/Logo-ReservIA-1.ico"
                    alt="ReservIA Logo"
                    width={35}
                    height={10}
                  />
                </Box>
                <Typography
                  noWrap
                  sx=
                  {{
                    ml: 2,
                    color: "white",
                    fontWeight: "bold",
                    fontFamily: "Arial, sans-serif",
                    fontSize: { xs: "13px", sm: "15px", md: "15px" },
                    flexGrow: 1
                  }}
                >
                  {localName || "Cargando..."}
                </Typography>
                {!isMobile && (
                  <Box sx={{ display: "flex", gap: 0, mr: 1, height: "45px" }}>
                    {topNavButtons.map(btn => (
                      btn.menu ? (
                        <React.Fragment key={btn.label}>
                          <Box sx={{ display: 'flex', height: '100%' }}>
                            <IconButton
                              color="inherit"
                              onClick={() => router.push("/EmployeePage")}
                              sx={{
                                color: "white",
                                borderRadius: 0,
                                height: "100%",
                                px: 0,
                                backgroundColor: ["/EmployeePage", /*"/SchedulesPage",*/ "/EmployeeAbsencePage"].includes(currentPath) ? "#384556ff" : "transparent",
                                "&:hover": {
                                  backgroundColor: ["/EmployeePage", /*"/SchedulesPage",*/ "/EmployeeAbsencePage"].includes(currentPath) ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                                },
                              }}
                            >
                              <Typography variant="caption" sx={{
                                ml: 0.5,
                                color: "white",
                                fontSize: '14px',
                                fontWeight: ["/EmployeePage", /*"/SchedulesPage",*/ "/EmployeeAbsencePage"].includes(currentPath) ? "bold" : "normal",
                                "&:hover": {
                                  textDecoration: "underline",
                                },
                              }}>{btn.label}</Typography>
                            </IconButton>
                            <IconButton
                              color="inherit"
                              onClick={handleEmployeeMenuClick}
                              sx={{
                                color: "white",
                                borderRadius: 0,
                                height: "100%",
                                px: 0.5,
                                minWidth: '30px',
                                backgroundColor: ["/EmployeePage", /*"/SchedulesPage",*/ "/EmployeeAbsencePage"].includes(currentPath) ? "#384556ff" : "transparent",
                                "&:hover": {
                                  backgroundColor: ["/EmployeePage", /*"/SchedulesPage",*/ "/EmployeeAbsencePage"].includes(currentPath) ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                                },
                              }}
                            >
                              <ArrowDropDownIcon sx={{ fontSize: '20px' }} />
                            </IconButton>
                          </Box>
                        </React.Fragment>
                      ) : (
                        <IconButton
                          key={btn.label}
                          color="inherit"
                          onClick={() => router.push(btn.route!)}
                          sx={{
                            color: "white",
                            borderRadius: 0,
                            height: "100%",
                            px: { md: 1.5, xs: 1 },
                            backgroundColor: currentPath === btn.route ? "#384556ff" : "transparent",
                            "&:hover": {
                              backgroundColor: currentPath === btn.route ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                            },
                          }}
                        >
                          <Typography variant="caption" sx={{
                            ml: 0.5,
                            color: "white",
                            fontSize: '14px',
                            fontWeight: currentPath === btn.route ? "bold" : "normal",
                            "&:hover": {
                              textDecoration: "underline",
                            },
                          }}>{btn.label}</Typography>
                        </IconButton>
                      )
                    ))}
                  </Box>
                )}

                <IconButton
                  color="inherit"
                  sx={{
                    mr: 1,
                    width: 35,
                    height: 35,
                    borderRadius: "50%",
                    backgroundColor: "#697d98ff",
                    "&:hover": { backgroundColor: "#5e6c80ff" },
                  }}
                  onClick={() => router.push("/ProfilePage")}
                >
                  <Typography sx={{ color: "#fff", fontWeight: "bold" }}>
                    {localName ? localName.charAt(0).toUpperCase() : "U"}
                  </Typography>
                </IconButton>

              </Box>
            </Toolbar>
          </AppBar>

          {/* Contenido principal */}
          <Box
            component="main"
            sx={{
              p: { xs: 1, sm: 2 },
              width: "100%",
              mt: { xs: "45px", sm: "30px" },
              mb: isMobile ? "56px" : 0,
              minHeight: 1,
              flex: 1,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {children}
          </Box>

          {/* BottomNavigation para móviles con menú */}
          {isMobile && (
            <Paper
              sx={{
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: theme.zIndex.appBar + 1,
                borderTop: "1px solid #e0e0e0",
                backgroundColor: "#262627ff",
              }}
              elevation={3}
            >
              <BottomNavigation
                showLabels
                value={bottomNavValue}
                onChange={(_, newValue) => {
                  if (mobileNavButtons[newValue].menu) {
                    setBottomNavValue(newValue);
                    setMenuAnchorEl(document.body);
                  } else if (mobileNavButtons[newValue].hasMenu) {
                    setBottomNavValue(newValue);
                    router.push(mobileNavButtons[newValue].route!);
                  } else {
                    setBottomNavValue(newValue);
                    router.push(mobileNavButtons[newValue].route!);
                  }
                }}
                sx={{
                  backgroundColor: "#262627ff",
                  "& .MuiBottomNavigationAction-root": {
                    color: "#e0e0e0ff",
                    transition: "all 0.3s ease",
                    "&.Mui-selected": {
                      color: "#fff",
                      backgroundColor: "#384556ff",
                      mx: 0.5,
                    },
                    "& .MuiBottomNavigationAction-label": {
                      fontSize: "0.75rem",
                      "&.Mui-selected": {
                        fontWeight: "bold",
                      },
                    },
                  },
                }}
              >

                {mobileNavButtons.map((btn, idx) => (
                  <BottomNavigationAction
                    key={btn.label}
                    label={btn.label}
                    icon={
                      btn.hasMenu ? (
                        <Box
                          onClick={(e) => {
                            e.stopPropagation();
                            setMobileEmployeeMenuAnchorEl(e.currentTarget);
                          }}
                          sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}
                        >
                          {btn.icon}
                        </Box>
                      ) : btn.icon
                    }
                    onClick={btn.menu ? handleMenuClick : undefined}
                  />
                ))}
              </BottomNavigation>
              {/* Menú desplegable para el botón "Menú" */}
              <Menu
                anchorEl={menuAnchorEl}
                open={menuOpen}
                onClose={() => setMenuAnchorEl(null)}
                anchorOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                slotProps={{
                  paper: {
                    sx: {
                      left: 0,
                      right: 0,
                      width: "50vw",
                      maxWidth: "100vw",
                      borderRadius: 0,
                      backgroundColor: "#262627ff",
                      color: "#fff",
                    },
                  },
                }}
              >
                {mobileMenuOptions.map(option => (
                  <MenuItem
                    key={option.label}
                    onClick={() => handleMenuItemClick(option.route)}
                    sx={{
                      py: 2,
                      "&:hover": { backgroundColor: "#262627ff" }
                    }}
                  >
                    <ListItemIcon sx={{ color: "#fff", minWidth: 36 }}>
                      {option.icon}
                    </ListItemIcon>
                    <ListItemText primary={option.label} />
                  </MenuItem>
                ))}
              </Menu>

              {/* Menú desplegable para el botón "Empleados" en móvil */}
              <Menu
                anchorEl={mobileEmployeeMenuAnchorEl}
                open={mobileEmployeeMenuOpen}
                onClose={() => setMobileEmployeeMenuAnchorEl(null)}
                anchorOrigin={{
                  vertical: "top",
                  horizontal: "center",
                }}
                transformOrigin={{
                  vertical: "bottom",
                  horizontal: "center",
                }}
                slotProps={{
                  paper: {
                    sx: {
                      minWidth: "160px",
                      borderRadius: 0,
                      backgroundColor: "#262627ff",
                      color: "#fff",
                      mb: 1,
                    },
                  },
                }}
              >
                <MenuItem
                  onClick={() => handleMobileEmployeeMenuItemClick("/EmployeePage")}
                  sx={{
                    py: 1.5,
                    px: 2,
                    fontSize: "14px",
                    backgroundColor: currentPath === "/EmployeePage" ? "#384556ff" : "transparent",
                    "&:hover": {
                      backgroundColor: currentPath === "/EmployeePage" ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                    },
                    fontWeight: currentPath === "/EmployeePage" ? "bold" : "normal",
                  }}
                >
                  Empleados
                </MenuItem>
                <MenuItem
                  onClick={() => handleMobileEmployeeMenuItemClick("/EmployeeSchedulesPage")}
                  sx={{
                    py: 1.5,
                    px: 2,
                    fontSize: "14px",
                    backgroundColor: currentPath === "/EmployeeSchedulesPage" ? "#384556ff" : "transparent",
                    "&:hover": {
                      backgroundColor: currentPath === "/EmployeeSchedulesPage" ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                    },
                    fontWeight: currentPath === "/SchedulesPage" ? "bold" : "normal",
                  }}
                >
                  Horarios de empleados
                </MenuItem>
                <MenuItem
                  onClick={() => handleMobileEmployeeMenuItemClick("/EmployeeAbsencePage")}
                  sx={{
                    py: 1.5,
                    px: 2,
                    fontSize: "14px",
                    backgroundColor: currentPath === "/EmployeeAbsencePage" ? "#384556ff" : "transparent",
                    "&:hover": {
                      backgroundColor: currentPath === "/EmployeeAbsencePage" ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                    },
                    fontWeight: currentPath === "/EmployeeAbsencePage" ? "bold" : "normal",
                  }}
                >
                  Ausencias/Vacaciones
                </MenuItem>
              </Menu>
            </Paper>
          )}

          {/* Menú desplegable para el botón "Empleados" en desktop */
            <Menu
              anchorEl={employeeMenuAnchorEl}
              open={employeeMenuOpen}
              onClose={() => setEmployeeMenuAnchorEl(null)}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "left",
              }}
              slotProps={{
                paper: {
                  sx: {
                    minWidth: "180px",
                    borderRadius: 0,
                    backgroundColor: "#262627ff",
                    color: "#fff",
                    mt: 0,
                  },
                },
              }}
            >
              {topNavButtons.find(btn => btn.menu)?.submenu?.map(option => (
                <MenuItem
                  key={option.label}
                  onClick={() => handleEmployeeMenuItemClick(option.route)}
                  sx={{
                    py: 1.5,
                    px: 2,
                    fontSize: "14px",
                    backgroundColor: currentPath === option.route ? "#384556ff" : "transparent",
                    "&:hover": {
                      backgroundColor: currentPath === option.route ? "#495866ff" : "rgba(255, 255, 255, 0.08)",
                    },
                    fontWeight: currentPath === option.route ? "bold" : "normal",
                  }}
                >
                  {option.label}
                </MenuItem>
              ))}
            </Menu>
          }
        </Box>
      </Box>
    </Suspense>
  );
}