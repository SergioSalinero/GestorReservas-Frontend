// app/ReservationPage/page.tsx
"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Collapse,
  Menu,
  MenuItem,
  IconButton,
  Select,
  FormControl,
  Snackbar,
  Alert,
} from "@mui/material";
import { useRouter } from "next/navigation";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from '@mui/icons-material/CancelOutlined';//DeleteOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';
import FiltersIcon from '@mui/icons-material/FilterAltOutlined';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AssessmentIcon from '@mui/icons-material/Assessment';
import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import Filters from "@/app/ReservationPage/Components/ReservationFilters";
import ReservationCard from "@/app/ReservationPage/ReservationCard";
import CustomerCard from "@/app/CustomerPage/CustomerCard";
import ServiceCard from "@/app/ServicePage/ServiceCard";
import EmployeeCard from "@/app/EmployeePage/EmployeeCard";
import ReservationTable from "@/app/ReservationPage/Components/ReservationTable";
import ReservationCalendar from "@/app/ReservationPage/Components/ReservationCalendarCard";
import Footer from "@/app/components/Footer";
import { Reservation, Customer, Service, Employee } from "@/app/components/helpers";
import { GET_RESERVATIONS, POST_CANCEL_RESERVATIONS } from '@/app/utils/config';
import { parseMadridDateTime } from "@/app/utils/datetime";


export default function ReservationsPageClient() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [reservationCardOpen, setReservationCardOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState<"all" | "name" | "phone_number" | "service_name" | "employee_name" | "status" | "date" | "start_time" | "end_time">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "confirmed" | "cancelled">("confirmed");
  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs().startOf("day"));
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showCalendarDialog, setShowCalendarDialog] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [editingFromCalendar, setEditingFromCalendar] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [token, setToken] = useState('');
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  let storedToken: string | null = null;

  const router = useRouter();

  dayjs.extend(timezone);
  dayjs.extend(utc);

  useEffect(() => {
    storedToken = localStorage.getItem('accessToken');

    if (!storedToken) {
      router.push('/LoginPage');
      return;
    }

    setToken(storedToken)

    fetchReservations();
  }, []);



  const fetchReservations = async () => {
    try {
      const response = await fetch(GET_RESERVATIONS, {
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
      } else {
        const data = await response.json();

        const reservationsData = data.reservationsData;console.log(reservationsData)
        setReservations(reservationsData);
      }
    } catch (error) {
      console.error("Error fetching reservations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para refrescar las reservas después de cambios
  const refreshReservations = async () => {
    try {
      const response = await fetch(GET_RESERVATIONS, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        cache: "no-store"
      });

      if (response.status === 401) {
        router.push('/LoginPage');
        return;
      }
      else {
        const data = await response.json();
        setReservations(data.reservationsData);
      }
    } catch (error) {
      console.error("Error refreshing reservations:", error);
    }
  };


  // Función para normalizar texto eliminando acentos
  const normalizeText = (text: string): string => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, ''); // Elimina los diacríticos (acentos)
  };

  const filteredReservations = reservations?.filter((res) => {
    // Validación de campos para evitar errores con null/undefined
    if (!res) return false;

    const initialDateTime = parseMadridDateTime(res.initial_datetime);
    const finalDateTime = parseMadridDateTime(res.final_datetime);
    const initialDateDash = initialDateTime?.format("DD-MM-YYYY") || "";
    const initialDateSlash = initialDateTime?.format("DD/MM/YYYY") || "";
    const initialDateIso = initialDateTime?.format("YYYY-MM-DD") || "";
    const initialTime = initialDateTime?.format("HH:mm") || "";
    const finalTime = finalDateTime?.format("HH:mm") || "";

    // Búsqueda por campo específico
    const normalizedQuery = normalizeText(searchQuery);
    let matchSearch = searchQuery === "";

    if (!matchSearch) {
      switch (searchField) {
        case "name":
          matchSearch = normalizeText(res.name || "").includes(normalizedQuery);
          break;
        case "phone_number":
          matchSearch = (res.phone_number || "").toString().includes(searchQuery);
          break;
        case "service_name":
          matchSearch = normalizeText(res.service_name || "").includes(normalizedQuery);
          break;
        case "employee_name":
          matchSearch = normalizeText(res.employee_name || "").includes(normalizedQuery);
          break;
        case "status":
          matchSearch =
            (res.status === "confirmed" && (normalizeText("confirmada").includes(normalizedQuery) || normalizeText("confirmado").includes(normalizedQuery))) ||
            (res.status === "cancelled" && (normalizeText("cancelada").includes(normalizedQuery) || normalizeText("cancelado").includes(normalizedQuery))) ||
            (res.status === "completed" && (normalizeText("completada").includes(normalizedQuery) || normalizeText("completado").includes(normalizedQuery)));
          break;
        case "date":
          // Búsqueda por fecha (formato DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD)
          matchSearch =
            initialDateDash.includes(searchQuery) ||
            initialDateSlash.includes(searchQuery) ||
            initialDateIso.includes(searchQuery);
          break;
        case "start_time":
          // Búsqueda por hora de inicio (formato HH:MM)
          matchSearch = initialTime.includes(searchQuery);
          break;
        case "end_time":
          // Búsqueda por hora de fin (formato HH:MM)
          matchSearch = finalTime.includes(searchQuery);
          break;
        case "all":
        default:
          // Búsqueda unificada en todos los campos (comportamiento original)
          matchSearch =
            normalizeText(res.name || "").includes(normalizedQuery) ||
            (res.phone_number || "").toString().includes(searchQuery) ||
            // Búsqueda por fecha (formato DD-MM-YYYY o DD/MM/YYYY)
            initialDateDash.includes(searchQuery) ||
            initialDateSlash.includes(searchQuery) ||
            initialDateIso.includes(searchQuery) ||
            // Búsqueda por hora (formato HH:MM)
            initialTime.includes(searchQuery) ||
            finalTime.includes(searchQuery) ||
            // Búsqueda por servicio
            normalizeText(res.service_name || "").includes(normalizedQuery) ||
            // Búsqueda por empleado
            normalizeText(res.employee_name || "").includes(normalizedQuery) ||
            // Búsqueda por estado (español)
            (res.status === "confirmed" && (normalizeText("confirmada").includes(normalizedQuery) || normalizeText("confirmado").includes(normalizedQuery))) ||
            (res.status === "cancelled" && (normalizeText("cancelada").includes(normalizedQuery) || normalizeText("cancelado").includes(normalizedQuery))) ||
            (res.status === "completed" && (normalizeText("completada").includes(normalizedQuery) || normalizeText("completado").includes(normalizedQuery)));
          break;
      }
    }

    const matchStatus = statusFilter === "all" || res.status === statusFilter;

    const date = initialDateTime;

    const matchDate = !date ||
      (!startDate || date.isSame(startDate, "day") || date.isAfter(startDate)) &&
      (!endDate || date.isSame(endDate, "day") || date.isBefore(endDate));

    return matchSearch && matchStatus && matchDate;
  });


  const handleCancelSelected = () => {
    if (selectedIds.length === 0) return;
    setShowCancelDialog(true);
  };

  const confirmCancelSelected = async () => {
    if (selectedIds.length === 0) return;

    const selectedReservations = reservations.filter(res => selectedIds.includes(res.id));

    try {
      setIsLoading(true);
      setShowCancelDialog(false);

      const reservationsData = selectedReservations.map(reservation => ({
        id: reservation.id,
      }));

      const payload = {
        reservationsData: reservationsData,
      };

      const response = await fetch(POST_CANCEL_RESERVATIONS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        cache: "no-store",
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.push('/LoginPage');
        return;
      }
      else {
        if (response.ok) {
          setAlertMessage("Reservas canceladas con éxito.");
          setShowSuccessAlert(true);
          await refreshReservations();
        }

        setSelectedIds([]);
      }
    } catch (error) {
      console.error("Error cancelando reservas:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCustomers = async () => { };
  const refreshServices = async () => { };
  const refreshEmployees = async () => { };


  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <Box
        sx={{
          p: { xs: 0.5, sm: 1.5 },
          overflowX: "hidden",
          width: "100%",
          boxSizing: "border-box",
          minHeight: { xs: 'calc(100vh - 120px)', sm: 'auto' }, // Asegurar altura mínima en móviles
        }}
      >
        <Box
          sx={{
            backgroundColor: 'white',
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 1, sm: 1.5, md: 0 },
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
            p: { xs: 1, sm: 1.5, md: 0 },
            "&:hover": {
              boxShadow: "0 8px 25px rgba(0, 0, 0, 0.1)",
            },
          }}
        >
          {/* Botones para escritorio */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              flexDirection: 'row',
              gap: 0,
              width: 'auto',
            }}
          >
            <Button
              sx={{
                backgroundColor: 'transparent',
                color: 'black',
                borderRadius: 0,
                textTransform: 'none',
                minHeight: '40px',
                fontSize: '14px',
                px: 1.5,
                py: 1,
                minWidth: 'auto',
                '&:hover': {
                  backgroundColor: '#e6e9eeff',
                }
              }}
              startIcon={<AddIcon />}
              onClick={() => setReservationCardOpen(true)}
            >
              Nuevo
            </Button>

            <Button
              sx={{
                backgroundColor: 'transparent',
                color: 'black',
                borderRadius: 0,
                textTransform: 'none',
                minHeight: '40px',
                fontSize: '14px',
                px: 1.5,
                py: 1,
                minWidth: 'auto',
                '&:hover': {
                  backgroundColor: '#e6e9eeff',
                },
                '&:disabled': {
                  color: 'rgba(0, 0, 0, 0.26)',
                  backgroundColor: 'transparent',
                }
              }}
              startIcon={<EditIcon />}
              onClick={() => {
                if (selectedIds.length === 1) {
                  const reservationToEdit = reservations.find(r => r.id === selectedIds[0]);
                  if (reservationToEdit) {
                    setEditingReservation(reservationToEdit);
                    setEditingFromCalendar(false);
                  }
                }
              }}
              disabled={selectedIds.length !== 1}
            >
              Editar {selectedIds.length === 1 ? `(${selectedIds.length})` : ''}
            </Button>

            <Button
              sx={{
                backgroundColor: 'transparent',
                color: selectedIds.length > 0 ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                borderRadius: 0,
                textTransform: 'none',
                minHeight: '40px',
                fontSize: '14px',
                px: 1.5,
                py: 1,
                minWidth: 'auto',
                '&:hover': {
                  backgroundColor: '#e6e9eeff',
                },
                '&:disabled': {
                  color: 'rgba(0, 0, 0, 0.26)',
                  backgroundColor: 'transparent',
                }
              }}
              startIcon={<DeleteIcon />}
              onClick={handleCancelSelected}
              disabled={selectedIds.length === 0}
            >
              Cancelar {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
            </Button>

            <Box
              sx={{
                width: '1px',
                height: '40px',
                backgroundColor: '#000',
                margin: '0 8px',
                alignSelf: 'center'
              }}
            />

            <Button
              sx={{
                backgroundColor: 'transparent',
                color: 'black',
                borderRadius: 0,
                textTransform: 'none',
                minHeight: '40px',
                fontSize: '14px',
                px: 1.5,
                py: 1,
                '&:hover': {
                  backgroundColor: '#e6e9eeff',
                }
              }}
              onClick={() => setShowCalendarDialog(true)}
            >
              Abrir calendario
            </Button>

            <Button
              sx={{
                backgroundColor: 'transparent',
                color: 'black',
                borderRadius: 0,
                textTransform: 'none',
                minHeight: '40px',
                fontSize: '14px',
                px: 1.5,
                py: 1,
                '&:hover': {
                  backgroundColor: '#e6e9eeff',
                }
              }}
              onClick={() => router.push('/CalendarPage')}
              hidden={true}
            >
              Informes
            </Button>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: { xs: 1, sm: 1 },
              width: { xs: '100%', sm: 'auto' },
              mt: { xs: 1, sm: 0 },
            }}
          >
            {/* Campo de búsqueda integrado */}
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                width: { xs: '100%', sm: '500px', md: '250px' },
                order: { xs: -1, sm: 0 },
                mb: { xs: 1, sm: 0 },
                mr: { xs: 0, sm: 1 },
              }}
            >
              <FormControl
                size="small"
                sx={{
                  minWidth: { xs: '100px', sm: '101px' },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0,
                    backgroundColor: '#fafafa',
                    height: { xs: '36px', sm: '30px' },
                    '& fieldset': {
                      border: '1px solid #ddd'
                    },
                    '&:hover fieldset': {
                      border: '1px solid #999',
                    },
                    '&.Mui-focused fieldset': {
                      border: '1.5px solid #000'
                    },
                  }
                }}
              >
                <Select
                  value={searchField}
                  onChange={(e) => setSearchField(e.target.value as typeof searchField)}
                  displayEmpty
                  sx={{
                    fontSize: { xs: '11px', sm: '12px' },
                  }}
                >
                  <MenuItem value="all">Todos</MenuItem>
                  <MenuItem value="name">Nombre</MenuItem>
                  <MenuItem value="phone_number">Teléfono</MenuItem>
                  <MenuItem value="service_name">Servicio</MenuItem>
                  <MenuItem value="employee_name">Empleado</MenuItem>
                  <MenuItem value="status">Estado</MenuItem>
                  <MenuItem value="date">Fecha</MenuItem>
                  <MenuItem value="start_time">Hora inicio</MenuItem>
                  <MenuItem value="end_time">Hora fin</MenuItem>
                </Select>
              </FormControl>

              <TextField
                placeholder={
                  searchField === "all" ? "Buscar reservas..." :
                    searchField === "name" ? "Buscar por nombre..." :
                      searchField === "phone_number" ? "Buscar por teléfono..." :
                        searchField === "service_name" ? "Buscar por servicio..." :
                          searchField === "employee_name" ? "Buscar por empleado..." :
                            searchField === "status" ? "Buscar por estado..." :
                              searchField === "date" ? "Buscar por fecha (DD-MM-YYYY)..." :
                                searchField === "start_time" ? "Buscar por hora inicio (HH:MM)..." :
                                  searchField === "end_time" ? "Buscar por hora fin (HH:MM)..." :
                                    "Buscar reservas..."
                }
                variant="outlined"
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                fullWidth
                inputRef={searchInputRef}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: { xs: '36px', sm: '30px' },
                    borderRadius: 0,
                    border: '1px solid #000',
                    backgroundColor: '#fafafa',
                    transition: 'all 0.2s ease',
                    '& fieldset': {
                      border: '1px solid #ddd'
                    },
                    '&:hover fieldset': {
                      border: '1px solid #999',
                    },
                    '&.Mui-focused': {
                      backgroundColor: 'white',
                      '& fieldset': {
                        border: '1.5px solid #000'
                      }
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    fontSize: { xs: '14px', sm: '16px' },
                    '&::placeholder': {
                      fontSize: { xs: '13px', sm: '14px' },
                      color: '#999'
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                  }
                }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                gap: 0,
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              {/* Menú desplegable para móvil/tablet */}
              <IconButton
                sx={{
                  display: { xs: 'flex', md: 'none' },
                  backgroundColor: showMobileMenu ? '#white' : 'transparent',
                  color: 'black',
                  borderRadius: 0,
                  minHeight: { xs: '36px', sm: '40px' },
                  minWidth: { xs: '36px', sm: '40px' },
                  '&:hover': {
                    backgroundColor: showMobileMenu ? '#bbdefb' : '#e6e9eeff',
                  }
                }}
                onClick={(event) => {
                  setMenuAnchorEl(event.currentTarget);
                  setShowMobileMenu(true);
                }}
              >
                <MoreVertIcon />
              </IconButton>

              <Menu
                anchorEl={menuAnchorEl}
                open={showMobileMenu}
                onClose={() => {
                  setShowMobileMenu(false);
                  setMenuAnchorEl(null);
                }}
                slotProps={{
                  paper: {
                    sx: {
                      borderRadius: 0,
                    },
                  },
                }}
              >
                <MenuItem
                  onClick={() => {
                    setReservationCardOpen(true);
                    setShowMobileMenu(false);
                    setMenuAnchorEl(null);
                  }}
                  sx={{ fontSize: '14px', py: 1.5 }}
                >
                  <AddIcon sx={{ mr: 1.5, fontSize: '20px' }} />
                  Nuevo
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    if (selectedIds.length === 1) {
                      const reservationToEdit = reservations.find(r => r.id === selectedIds[0]);
                      if (reservationToEdit) {
                        setEditingReservation(reservationToEdit);
                        setEditingFromCalendar(false);
                      }
                    }
                    setShowMobileMenu(false);
                    setMenuAnchorEl(null);
                  }}
                  disabled={selectedIds.length !== 1}
                  sx={{ fontSize: '14px', py: 1.5 }}
                >
                  <EditIcon sx={{ mr: 1.5, fontSize: '20px' }} />
                  Editar {selectedIds.length === 1 ? `(${selectedIds.length})` : ''}
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    handleCancelSelected();
                    setShowMobileMenu(false);
                    setMenuAnchorEl(null);
                  }}
                  disabled={selectedIds.length === 0}
                  sx={{
                    fontSize: '14px',
                    py: 1.5,
                    color: selectedIds.length > 0 ? '#d32f2f' : 'rgba(0, 0, 0, 0.26)'
                  }}
                >
                  <DeleteIcon sx={{ mr: 1.5, fontSize: '20px' }} />
                  Cancelar {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    setShowCalendarDialog(true);
                    setShowMobileMenu(false);
                    setMenuAnchorEl(null);
                  }}
                  sx={{ fontSize: '14px', py: 1.5 }}
                >
                  <CalendarTodayIcon sx={{ mr: 1.5, fontSize: '20px' }} />
                  Abrir calendario
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    router.push('/CalendarPage');
                    setShowMobileMenu(false);
                    setMenuAnchorEl(null);
                  }}
                  sx={{ fontSize: '14px', py: 1.5 }}
                  hidden={true}
                >
                  <AssessmentIcon sx={{ mr: 1.5, fontSize: '20px' }} />
                  Informes
                </MenuItem>
              </Menu>

              <Button
                sx={{
                  backgroundColor: showFilters ? '#e6e9eeff' : 'transparent',
                  color: 'black',
                  borderRadius: 0,
                  textTransform: 'none',
                  minHeight: { xs: '36px', sm: '40px' },
                  fontSize: { xs: '13px', sm: '14px' },
                  flex: { xs: 1, sm: 'none' },
                  px: { xs: 1, sm: 1.5 },
                  py: { xs: 0.5, sm: 1 },
                  '&:hover': {
                    backgroundColor: '#e6e9eeff',
                  }
                }}
                startIcon={<FiltersIcon sx={{ fontSize: { xs: '18px', sm: '20px' } }} />}
                onClick={() => setShowFilters(!showFilters)}
              >
                Filtros
              </Button>
            </Box>
          </Box>
        </Box>


        { /* Panel de filtros */}
        <Collapse in={showFilters} timeout={300} unmountOnExit>
          <Box
            sx={{
              backgroundColor: 'white',
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
              "&:hover": {
                boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
              },
            }}
          >
            <Filters
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
            />
          </Box>
        </Collapse>


        { /* Visualización de la tabla */}
        {isLoading ? (
          <Box display="flex" justifyContent="center" mt={4}
            sx={{
              backgroundColor: 'white',
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
              "&:hover": {
                boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
              }
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Box
            mt={{ xs: 1, sm: 2 }}
            sx={{
              backgroundColor: 'white',
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
              "&:hover": {
                boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
              }
            }}
          >
            <ReservationTable
              data={filteredReservations}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              onEditReservation={(reservation) => {
                setEditingReservation(reservation);
                setEditingFromCalendar(false);
              }}
              onEditCustomer={(customer) => {
                setEditingCustomer(customer);
              }}
              onEditService={(service) => {
                setEditingService(service)
              }}
              onEditEmployee={(employee) => {
                setEditingEmployee(employee);
              }}
            />
          </Box>
        )}


        {/* Diálogo de creación de nueva reserva */}
        <Dialog
          open={reservationCardOpen}
          onClose={() => setReservationCardOpen(false)}
          maxWidth="lg"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: '100vh', sm: 'calc(100vh - 64px)' },
              borderRadius: 0
            }
          }}
        >
          <DialogContent sx={{
            overflowY: 'auto',
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
          }}>
            {<ReservationCard
              reservation={null}
              reservationsArray={reservations}
              storedToken={token}
              onClose={() => setReservationCardOpen(false)}
              onReservationUpdated={refreshReservations}
            />}
          </DialogContent>
        </Dialog>

        {/* Diálogo de edición de reserva */}
        <Dialog
          open={!!editingReservation}
          onClose={() => {
            if (editingFromCalendar) {
              setEditingReservation(null);
              setEditingFromCalendar(false);
            } else {
              setEditingReservation(null);
              setSelectedIds([]);
            }
          }}
          maxWidth="lg"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: '100vh', sm: 'calc(100vh - 64px)' },
              borderRadius: 0,
            }
          }}
        >
          <DialogContent sx={{
            overflowY: 'auto',
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1
          }}>
            {editingReservation && (
              <ReservationCard
                reservation={editingReservation}
                reservationsArray={reservations}
                storedToken={token}
                onClose={() => {
                  if (editingFromCalendar) {
                    // Si se abrió desde el calendario, volver al calendario
                    setEditingReservation(null);
                    setEditingFromCalendar(false);
                    // El calendario ya está abierto, no necesitamos hacer nada más
                  } else {
                    // Si se abrió desde la lista, simplemente cerrar
                    setEditingReservation(null);
                    setSelectedIds([]);
                  }
                }}
                onReservationUpdated={refreshReservations}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Diálogo de edición de clientes */}
        <Dialog
          open={!!editingCustomer}
          onClose={() => {
            setEditingCustomer(null);
            setSelectedIds([]);
          }}
          maxWidth="lg"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: '100vh', sm: 'calc(100vh - 64px)' },
              borderRadius: 0,
            }
          }}
        >
          <DialogContent sx={{
            overflowY: 'auto',
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1
          }}>
            {editingCustomer && (
              <CustomerCard
                customer={editingCustomer}
                storedToken={token}
                onClose={() => {
                  setEditingCustomer(null);
                  setSelectedIds([]);
                }}
                onCustomerUpdated={refreshCustomers}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Diálogo de edición de servicios */}
        <Dialog
          open={!!editingService}
          onClose={() => {
            setEditingService(null);
            setSelectedIds([]);
          }}
          maxWidth="lg"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: '100vh', sm: 'calc(100vh - 64px)' },
              borderRadius: 0,
            }
          }}
        >
          <DialogContent sx={{
            overflowY: 'auto',
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1
          }}>
            {editingService && (
              <ServiceCard
                service={editingService}
                storedToken={token}
                onClose={() => {
                  setEditingService(null);
                  setSelectedIds([]);
                }}
                onServiceUpdated={refreshServices}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Diálogo de edición de empleados */}
        <Dialog
          open={!!editingEmployee}
          onClose={() => {
            setEditingEmployee(null);
            setSelectedIds([]);
          }}
          maxWidth="lg"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: '100vh', sm: 'calc(100vh - 64px)' },
              borderRadius: 0,
            }
          }}
        >
          <DialogContent sx={{
            overflowY: 'auto',
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1
          }}>
            {editingEmployee && (
              <EmployeeCard
                employee={editingEmployee}
                storedToken={token}
                onClose={() => {
                  setEditingEmployee(null);
                  setSelectedIds([]);
                }}
                onEmployeeUpdated={refreshEmployees}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Diálogo del calendario */}
        <Dialog
          open={showCalendarDialog}
          onClose={() => {
            if (!editingFromCalendar) {
              setShowCalendarDialog(false);
            }
          }}
          maxWidth="lg"
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: '100vh', sm: 'calc(100vh - 64px)' },
              zIndex: editingFromCalendar ? 1200 : 1300, // Menor z-index cuando hay reserva abierta encima
              borderRadius: 0
            }
          }}
        >
          <DialogContent sx={{
            overflowY: 'auto',
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            flex: 1
          }}>
            {<ReservationCalendar
              reservationsArray={reservations}
              storedToken={token}
              onClose={() => {
                setShowCalendarDialog(false);
                setEditingFromCalendar(false);
              }}
              onEditReservation={(reservation) => {
                setEditingReservation(reservation);
                setEditingFromCalendar(true);
                // No cerrar el calendario, mantenerlo en el stack
              }}
              onReservationUpdated={refreshReservations}
            />}
          </DialogContent>
        </Dialog>

        {/* Diálogo de cancelación */}
        <Dialog
          open={showCancelDialog}
          onClose={() => setShowCancelDialog(false)}
          maxWidth="sm"
          fullWidth
          sx={{
            borderRadius: 0,
            '& .MuiDialog-paper': {
              margin: { xs: 1, sm: 2 },
              width: { xs: 'calc(100% - 16px)', sm: '100%' },
              borderRadius: 0
            }
          }}
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            Confirmar Cancelación
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ mt: 1, mb: 2 }}>
              ¿Estás seguro de que deseas cancelar {selectedIds.length} reserva{selectedIds.length > 1 ? 's' : ''}?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={confirmCancelSelected}
              variant="outlined"
              sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}

            >
              Sí
            </Button>
            <Button
              onClick={() => setShowCancelDialog(false)}
              variant="outlined"
              sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
            >
              No
            </Button>
          </DialogActions>
        </Dialog>

        {/* Alerts */}
        <Snackbar
          open={showSuccessAlert}
          autoHideDuration={4000}
          onClose={() => setShowSuccessAlert(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setShowSuccessAlert(false)}
            severity="success"
            sx={{ width: '100%' }}
          >
            {alertMessage}
          </Alert>
        </Snackbar>

        <Snackbar
          open={showErrorAlert}
          autoHideDuration={4000}
          onClose={() => setShowErrorAlert(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setShowErrorAlert(false)}
            severity="error"
            sx={{ width: '100%' }}
          >
            {alertMessage}
          </Alert>
        </Snackbar>
      </Box>

      <Footer />
    </Suspense>
  );
}
