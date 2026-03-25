import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import 'dayjs/locale/es';
import utc from 'dayjs/plugin/utc';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { Reservation, Service, Employee, formatPhoneNumber, getStatusLabel } from "@/app/components/helpers";
import { POST_VALIDATE_RESERVATION, POST_RESERVATION, POST_EDIT_RESERVATION, POST_CANCEL_RESERVATIONS, GET_SERVICES, GET_EMPLOYEES } from '@/app/utils/config';
import { formatMadridDateTime, getMadridDateKey, parseMadridDateTime } from "@/app/utils/datetime";
import ArrowBack from '@mui/icons-material/ArrowBack';
import ReservationTable from "./Components/ReservationTable";

interface Props {
  reservation: Reservation | null,
  reservationsArray?: Reservation[] | null,
  storedToken: string,
  onClose: () => void,
  onReservationUpdated?: () => Promise<void>,
}

export default function ReservationCard({ reservation, reservationsArray, storedToken, onClose, onReservationUpdated }: Props) {
  const [id, setId] = useState(reservation?.id || "");
  const [name, setName] = useState(reservation?.name || "");
  const [phoneNumber, setPhoneNumber] = useState(reservation?.phone_number || "");
  const [serviceName, setServiceName] = useState(reservation?.service_name || "");
  const [employeeName, setEmployeeName] = useState(reservation?.employee_name || "");
  const [initialDate, setInitialDate] = useState<Dayjs | null>(
    parseMadridDateTime(reservation?.initial_datetime)
  );
  const [initialTime, setInitialTime] = useState(
    formatMadridDateTime(reservation?.initial_datetime, 'HH:mm')
  );
  const [finalTime, setFinalTime] = useState(
    formatMadridDateTime(reservation?.final_datetime, 'HH:mm')
  );
  const [customerId, setCustomerId] = useState(reservation?.customer_id || "");
  const [serviceId, setServiceId] = useState(reservation?.service_id || "");
  const [employeeId, setEmployeeId] = useState(reservation?.employee_id || "");
  const [status, setStatus] = useState<"confirmed" | "cancelled" | "completed">(reservation?.status || "confirmed");
  const [createdAt, setCreatedAt] = useState(formatMadridDateTime(reservation?.created_at, 'DD/MM/YYYY HH:mm'));
  const [updatedAt, setUpdatedAt] = useState(formatMadridDateTime(reservation?.updated_at, 'DD/MM/YYYY HH:mm'));
  var [services, setServices] = useState<Service[]>([]);
  var [employees, setEmployees] = useState<Employee[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
  const [isReservation, setIsReservation] = useState(!!reservation?.id);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isValidating, setIsValidating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showValidateDialog, setShowValidateDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showDeleteSuccessDialog, setShowDeleteSuccessDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const router = useRouter();

  dayjs.extend(utc);
  dayjs.extend(isSameOrBefore);


  // Filtrar reservas para el día seleccionado
  const reservationsForSelectedDay = useMemo(() => {
    if (!initialDate || !reservationsArray) return [];
    const selectedDateKey = initialDate.format("YYYY-MM-DD");

    return reservationsArray.filter(reservation => {
      return getMadridDateKey(reservation.initial_datetime) === selectedDateKey;
    });
  }, [initialDate, reservationsArray]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch(GET_SERVICES, {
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

          services = data.servicesData;
          setServices(data.servicesData);
        }
      } catch (error) {
        console.error("Error fetching reservations:", error);
      }
    };

    const fetchEmployees = async () => {
      try {
        const response = await fetch(GET_EMPLOYEES, {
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

          employees = data.employeesData;
          setEmployees(data.employeesData);
        }
      } catch (error) {
        console.error("Error fetching reservations:", error);
      }
    };

    fetchServices();
    fetchEmployees();
  }, []);


  const calculateFinalTime = (
    initialTime: string,
    serviceId: string,
    services: Service[]
  ) => {
    if (!initialTime || !serviceId) return "";

    const service = services.find(s => s.id === serviceId);
    if (!service) return "";

    // Usamos el formato explícito HH:mm
    const start = dayjs(initialTime, "HH:mm");

    if (!start.isValid()) {
      console.error("Fecha inválida con initialTime:", initialTime);
      return "";
    }

    return start.add(service.duration_minutes, "minute").format("HH:mm");
  };

  // Función para validar los campos
  const validateReservation = async () => {
    setIsValidating(true);
    setErrors({});

    try {
      const response = await fetch(POST_VALIDATE_RESERVATION, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${storedToken}`,
        },
        body: JSON.stringify({
          reservationData: {
            id: id,
            customer_phone_number: phoneNumber,
            customer_name: name,
            datetime: initialDate?.format('YYYY-MM-DD') + ' ' + initialTime + ':00',
            service_name: serviceName,
            employee_name: employeeName,
            status: status
          }
        })
      });

      if (response.status === 401) {
        router.push('/LoginPage');
        return;
      } else {
        const data = await response.json();

        if (!response.ok) {
          setAlertMessage("Error al validar la reserva.");
          setShowErrorAlert(true);

          // Manejar errores de validación
          const fieldErrors: { [key: string]: string } = {};

          // Mapear código de error a campo específico
          const errorCodeToField: { [key: number]: string } = {
            1001: 'name',
            1002: 'phoneNumber',
            1003: 'initialDate',
            1004: 'initialTime',
            1005: 'serviceId',
            1006: 'employeeId',
            1007: 'status',
            1008: 'customer',
          };

          if (data.code != 1000) {
            const field = errorCodeToField[data.code];
            if (field) {
              fieldErrors[field] = data.error;
            }
          }
          setErrors(fieldErrors);
        } else {
          setAlertMessage("Validación exitosa.");
          setShowSuccessAlert(true);
        }
      }
    } catch (error) {
      console.error('Error en validación:', error);
    } finally {
      setIsValidating(false);
    }
  };


  const saveReservation = async () => {
    setIsSaving(true);
    setErrors({});

    try {
      const isEditing = !!id && id !== "";
      const apiUrl = isEditing ? POST_EDIT_RESERVATION : POST_RESERVATION;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${storedToken}`,
        },
        body: JSON.stringify({
          reservationData: {
            id: id,
            customer_phone_number: phoneNumber,
            customer_name: name,
            datetime: initialDate?.format('YYYY-MM-DD') + ' ' + initialTime + ':00',
            service_name: serviceName,
            employee_name: employeeName,
            status: status
          }
        })
      });

      if (response.status === 401) {
        router.push('/LoginPage');
        return;
      } else {
        const data = await response.json();

        if (!response.ok) {
          setAlertMessage("Error al guardar la reserva.");
          setShowErrorAlert(true);

          // Manejar errores de guardado
          const fieldErrors: { [key: string]: string } = {};

          // Mapear código de error a campo específico
          const errorCodeToField: { [key: number]: string } = {
            1001: 'name',
            1002: 'phoneNumber',
            1003: 'initialDate',
            1004: 'initialTime',
            1005: 'serviceId',
            1006: 'employeeId',
            1007: 'status',
            1008: 'customer'
          };

          if (data.code != 1000) {
            const field = errorCodeToField[data.code];
            if (field) {
              fieldErrors[field] = data.error;
            }
          }
          setErrors(fieldErrors);
        } else {
          setAlertMessage("Reserva guardada con éxito.");
          setShowSuccessAlert(true);
          setHasChanges(false);
          
          if (onReservationUpdated) {
            await onReservationUpdated();
          }

          onClose();
        }
      }
    } catch (error) {
      console.error('Error en guardado:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Función para eliminar la reserva
  const handleDeleteReservation = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      const response = await fetch(POST_CANCEL_RESERVATIONS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${storedToken}`,
        },
        body: JSON.stringify({ reservationsData: [{ id: id }] }),
      });

      if (response.status === 401) {
        router.push('/LoginPage');
        return;
      } else {
        if (!response.ok) {
          setAlertMessage("Error al cancelar la reserva.");
          setShowErrorAlert(true);

          setShowCancelDialog(false);
          setIsDeleting(false);
          return;
        }

        setShowCancelDialog(false);
        setAlertMessage("Reserva cancelada con éxito.");
        setShowSuccessAlert(true);
        
        if (onReservationUpdated) {
          await onReservationUpdated();
        }

        onClose();
      }
    } catch (error) {
      setShowCancelDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Box
      sx={{
        backgroundColor: 'white',
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        // Cambia height para móviles a 92dvh (o ajusta según prefieras)
        height: { xs: '92dvh', sm: '94dvh', md: '100%' },
        maxHeight: { xs: '92dvh', sm: '94dvh', md: '100%' },
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backgroundColor: 'white',
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.22)",
          padding: { xs: '6px', sm: '8px', md: '16px' },
          marginBottom: 0,
        }}
      >
        {/* Layout principal para pantallas medianas y grandes */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Button
              variant="outlined"
              onClick={() => {
                if (hasChanges) {
                  setShowConfirmCloseDialog(true);
                } else {
                  onClose();
                }
              }}
              sx={{
                height: '40px',
                width: '40px',
                minWidth: '40px',
                borderRadius: '5px',
                borderColor: 'transparent',
                backgroundColor: '#eaeaeaff',
                color: 'black',
                padding: 0,
                '&:hover': {
                  backgroundColor: '#bcbcbcff',
                  borderColor: 'transparent',
                },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ArrowBack sx={{ fontSize: 20 }} />
            </Button>

            <Typography
              variant="h6"
              sx={{
                fontSize: { md: '35px', lg: '35px', xs: '35px' },
                fontFamily: 'Calibri, sans-serif',
                fontWeight: 'light',
              }}
            >
              Ficha de reserva
            </Typography>
          </Box>

          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              disabled={!isReservation}
              onClick={() => setShowCancelDialog(true)}
              sx={{
                height: '40px',
                minWidth: '120px',
                borderColor: isReservation ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                backgroundColor: isReservation ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                textTransform: 'none',
                borderRadius: 0,
                color: isReservation ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                fontSize: '14px',
                '&:hover': {
                  backgroundColor: isReservation ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                },
                '&:disabled': {
                  color: 'rgba(0, 0, 0, 0.26)',
                  backgroundColor: 'transparent',
                },
              }}
            >
              Cancelar reserva
            </Button>

            <Button
              variant="outlined"
              onClick={validateReservation}
              disabled={isValidating || isSaving}
              sx={{
                height: '40px',
                minWidth: '80px',
                borderColor: '#363636ff',
                backgroundColor: 'transparent',
                textTransform: 'none',
                borderRadius: 0,
                color: 'black',
                fontSize: '14px',
                '&:hover': {
                  backgroundColor: '#e1e1e1ff',
                },
                '&:disabled': {
                  color: 'rgba(0, 0, 0, 0.26)',
                  borderColor: 'rgba(0, 0, 0, 0.26)',
                },
              }}
            >
              {isValidating ? <CircularProgress size={20} /> : 'Validar'}
            </Button>

            <Button
              variant="outlined"
              onClick={saveReservation}
              disabled={isValidating || isSaving || !hasChanges}
              sx={{
                height: '40px',
                minWidth: '80px',
                borderColor: '#363636ff',
                backgroundColor: 'transparent',
                textTransform: 'none',
                borderRadius: 0,
                color: 'black',
                fontSize: '14px',
                '&:hover': {
                  backgroundColor: '#e1e1e1ff',
                },
                '&:disabled': {
                  color: 'rgba(0, 0, 0, 0.26)',
                  borderColor: 'rgba(0, 0, 0, 0.26)',
                },
              }}
            >
              {isSaving ? <CircularProgress size={20} /> : 'Guardar'}
            </Button>
          </Box>
        </Box>

        {/* Layout móvil y tablet - dos filas */}
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          {/* Primera fila: botón atrás y título */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="flex-start"
            gap={2}
            sx={{ mb: { xs: 1, sm: 1 } }}
          >
            <Button
              variant="outlined"
              onClick={() => {
                if (hasChanges) {
                  setShowConfirmCloseDialog(true);
                } else {
                  onClose();
                }
              }}
              sx={{
                height: { xs: '32px', sm: '36px' },
                width: { xs: '32px', sm: '36px' },
                minWidth: { xs: '32px', sm: '36px' },
                borderRadius: '5px',
                borderColor: 'transparent',
                backgroundColor: '#eaeaeaff',
                color: 'black',
                padding: 0,
                '&:hover': {
                  backgroundColor: '#bcbcbcff',
                  borderColor: 'transparent',
                },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowBack sx={{ fontSize: { xs: 16, sm: 18 } }} />
            </Button>

            <Typography
              variant="h6"
              sx={{
                fontSize: { md: '35px', lg: '35px', xs: '35px' },
                fontFamily: 'Calibri, sans-serif',
                fontWeight: 'light',
                flex: 1
              }}
            >
              Ficha de reserva
            </Typography>
          </Box>

          {/* Segunda fila: botones de acción en diseño responsivo */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 1 },
              alignItems: 'stretch'
            }}
          >
            <Button
              variant="outlined"
              disabled={!isReservation}
              onClick={() => setShowCancelDialog(true)}
              sx={{
                height: { xs: '32px', sm: '36px' },
                flex: { xs: 1, sm: 'none' },
                minWidth: { sm: '120px' },
                borderColor: isReservation ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                backgroundColor: isReservation ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                textTransform: 'none',
                borderRadius: 0,
                color: isReservation ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                fontSize: { xs: '12px', sm: '14px' },
                '&:hover': {
                  backgroundColor: isReservation ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                },
                '&:disabled': {
                  color: 'rgba(0, 0, 0, 0.26)',
                  backgroundColor: 'transparent',
                },
              }}
            >
              <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                Cancelar Reserva
              </Box>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                Cancelar reserva
              </Box>
            </Button>

            <Box
              sx={{
                display: 'flex',
                gap: 1,
                flex: { xs: 1, sm: 'none' }
              }}
            >
              <Button
                variant="outlined"
                onClick={validateReservation}
                disabled={isValidating || isSaving}
                sx={{
                  height: { xs: '32px', sm: '36px' },
                  flex: 1,
                  minWidth: 0,
                  borderColor: '#363636ff',
                  backgroundColor: 'transparent',
                  textTransform: 'none',
                  borderRadius: 0,
                  color: 'black',
                  fontSize: { xs: '11px', sm: '12px' },
                  '&:hover': {
                    backgroundColor: '#e1e1e1ff',
                  },
                  '&:disabled': {
                    color: 'rgba(0, 0, 0, 0.26)',
                    borderColor: 'rgba(0, 0, 0, 0.26)',
                  },
                }}
              >
                {isValidating ? <CircularProgress size={20} /> : (
                  'Validar'
                )}
                {isValidating && (
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    Validando...
                  </Box>
                )}
              </Button>

              <Button
                variant="outlined"
                onClick={saveReservation}
                disabled={isValidating || isSaving || !hasChanges}
                sx={{
                  height: { xs: '32px', sm: '36px' },
                  flex: 1,
                  minWidth: 0,
                  borderColor: '#363636ff',
                  backgroundColor: 'transparent',
                  textTransform: 'none',
                  borderRadius: 0,
                  color: 'black',
                  fontSize: { xs: '11px', sm: '12px' },
                  '&:hover': {
                    backgroundColor: '#e1e1e1ff',
                  },
                  '&:disabled': {
                    color: 'rgba(0, 0, 0, 0.26)',
                    borderColor: 'rgba(0, 0, 0, 0.26)',
                  },
                }}
              >
                {isSaving ? <CircularProgress size={20} /> : (
                  'Guardar'
                )}
                {isSaving && (
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    Guardando...
                  </Box>
                )}
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          padding: { xs: '8px', sm: '12px', md: '20px' },
          backgroundColor: "#f1f1f1ff",
          minHeight: 0,
        }}
      >
        <Box
          display="flex"
          flexDirection="column"
          gap={{ xs: 2, sm: 2.5, md: 3 }}
          width="100%"
          alignItems="center"
          justifyContent="center"
          sx={{
            p: '5px',
            pt: '20px',
            pb: '20px',
            backgroundColor: 'white',
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
            "&:hover": {
              boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
            }
          }}
        >
          {/* Primera fila */}
          <Box
            display="flex"
            gap={{ xs: 1.5, sm: 2, md: 3 }}
            flexDirection={{ xs: 'column', md: 'row' }}
            width="100%"
            maxWidth="800px"
            justifyContent="center"
          >
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Nº
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <TextField
                disabled
                variant="outlined"
                value={id}
                sx={{
                  width: { xs: '100%', md: '200px' },
                  backgroundColor: '#e9e9e9ff',
                  '& .MuiOutlinedInput-root': {
                    height: '35px',
                    '& fieldset': {
                      borderWidth: '1px',
                      borderRadius: 0,
                      borderColor: 'black',
                    }
                  },
                }}
              />
            </Box>

            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  whiteSpace: 'nowrap',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Nombre del cliente
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                <TextField
                  variant="outlined"
                  value={name}
                  error={!!errors.customer}
                  onChange={(e) => {
                    setName(e.target.value);
                    setHasChanges(true);
                    // Limpiar error cuando el usuario empieza a escribir
                    if (errors.customer) {
                      setErrors(prev => ({ ...prev, customer: '' }));
                    }
                  }}
                  sx={{
                    width: { xs: '100%', md: '200px' },
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: errors.customer ? '#d32f2f' : 'black',
                      },
                      '&:hover fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.customer ? '#d32f2f' : 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.customer ? '#d32f2f' : 'black',
                      },
                    },
                  }}
                />
                {errors.customer && (
                  <Typography
                    variant="caption"
                    sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                  >
                    {errors.customer}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>

          {/* Segunda fila */}
          <Box
            display="flex"
            gap={{ xs: 1.5, sm: 2, md: 3 }}
            flexDirection={{ xs: 'column', md: 'row' }}
            width="100%"
            maxWidth="800px"
            justifyContent="center"
          >
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Contacto
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                <TextField
                  variant="outlined"
                  type="number"
                  value={phoneNumber}
                  error={!!errors.customer}
                  placeholder="Solo número (sin +34)"
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    setHasChanges(true);
                    if (errors.customer) {
                      setErrors(prev => ({ ...prev, customer: '' }));
                    }
                  }}
                  sx={{
                    width: { xs: '100%', md: '200px' },
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: errors.customer ? '#d32f2f' : 'black',
                      },
                      '&:hover fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.customer ? '#d32f2f' : 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.customer ? '#d32f2f' : 'black',
                      },
                    },
                  }}
                />
                {errors.customer && (
                  <Typography
                    variant="caption"
                    sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                  >
                    {errors.customer}
                  </Typography>
                )}
              </Box>
            </Box>

            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
              <Box
                display="flex"
                flexDirection={{ xs: 'column', md: 'row' }}
                alignItems={{ xs: 'flex-start', md: 'center' }}
                gap={{ xs: 0.5, md: 1 }}
                width={{ xs: '100%', md: '50%' }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: { xs: '14px', sm: '14px' },
                    textAlign: 'left',
                    fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                  }}
                >
                  Fecha de reserva
                </Typography>
                <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
                <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                  <DatePicker
                    value={initialDate}
                    onChange={(newDate) => {
                      setInitialDate(newDate);
                      setHasChanges(true);
                      if (errors.initialDate) {
                        setErrors(prev => ({ ...prev, initialDate: '' }));
                      }
                    }}
                    format="DD/MM/YYYY"
                    sx={{
                      width: { xs: '100%', md: '200px' },
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        variant: "outlined",
                        error: !!errors.initialDate,
                        sx: {
                          width: { xs: '100%', md: '200px' },
                          backgroundColor: 'white',
                          '& .MuiOutlinedInput-root': {
                            height: '35px',
                            width: { xs: '100%', md: '200px' },
                            '& input': {
                              fontSize: { xs: '14px', sm: '14px' },
                              padding: '8px 12px'
                            },
                            '& fieldset': {
                              borderWidth: '1px',
                              borderRadius: 0,
                              borderColor: errors.initialDate ? '#d32f2f' : 'black'
                            },
                            '&:hover fieldset': {
                              borderWidth: '2px',
                              borderColor: errors.initialDate ? '#d32f2f' : 'black',
                            },
                            '&.Mui-focused fieldset': {
                              borderWidth: '2px',
                              borderColor: errors.initialDate ? '#d32f2f' : 'black',
                            },
                          }
                        }
                      }
                    }}
                  />
                  {errors.initialDate && (
                    <Typography
                      variant="caption"
                      sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                    >
                      {errors.initialDate}
                    </Typography>
                  )}
                </Box>
              </Box>
            </LocalizationProvider>
          </Box>

          {/* Tercera fila */}
          <Box
            display="flex"
            gap={{ xs: 1.5, sm: 2, md: 3 }}
            flexDirection={{ xs: 'column', md: 'row' }}
            width="100%"
            maxWidth="800px"
            justifyContent="center"
          >
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Hora inicial
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                <TextField
                  type="time"
                  variant="outlined"
                  value={initialTime}
                  error={!!errors.initialTime}
                  onChange={(e) => {
                    setInitialTime(e.target.value);
                    setFinalTime(calculateFinalTime(e.target.value, serviceId, services));
                    setHasChanges(true);
                    if (errors.initialTime) {
                      setErrors(prev => ({ ...prev, initialTime: '' }));
                    }
                  }}
                  sx={{
                    width: { xs: '100%', md: '200px' },
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: errors.initialTime ? '#d32f2f' : 'black',
                      },
                      '&:hover fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.initialTime ? '#d32f2f' : 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.initialTime ? '#d32f2f' : 'black',
                      },
                    },
                  }}
                />
                {errors.initialTime && (
                  <Typography
                    variant="caption"
                    sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                  >
                    {errors.initialTime}
                  </Typography>
                )}
              </Box>
            </Box>

            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Hora final estimada
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                <TextField
                  disabled
                  type="time"
                  variant="outlined"
                  value={finalTime}
                  sx={{
                    width: { xs: '100%', md: '200px' },
                    backgroundColor: '#e9e9e9ff',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: 'black',
                      }
                    },
                  }}
                />
              </Box>
            </Box>
          </Box>

          {/* Cuarta fila */}
          <Box
            display="flex"
            gap={{ xs: 1.5, sm: 2, md: 3 }}
            flexDirection={{ xs: 'column', md: 'row' }}
            width="100%"
            maxWidth="800px"
            justifyContent="center"
          >
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Servicio
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' }, flex: { xs: 'none', md: 1 }, minWidth: { xs: '100%', md: '200px' } }}>
                <TextField
                  select
                  variant="outlined"
                  value={services.some(s => s.id === serviceId) ? serviceId : ""}
                  error={!!errors.serviceId}
                  onChange={(e) => {
                    const selectedService = services.find(s => s.id === e.target.value);
                    setServiceId(e.target.value);
                    setServiceName(selectedService?.name || "");
                    setFinalTime(calculateFinalTime(initialTime, e.target.value, services));
                    setHasChanges(true);
                    if (errors.serviceId) {
                      setErrors(prev => ({ ...prev, serviceId: '' }));
                    }
                  }}
                  sx={{
                    width: '100%',
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: errors.serviceId ? '#d32f2f' : 'black',
                      },
                      '&:hover fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.serviceId ? '#d32f2f' : 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.serviceId ? '#d32f2f' : 'black',
                      },
                    },
                  }}
                >
                  {services?.map(service => (
                    <MenuItem key={service.id} value={service.id}>
                      {service.name}
                    </MenuItem>
                  ))}
                </TextField>
                {errors.serviceId && (
                  <Typography
                    variant="caption"
                    sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                  >
                    {errors.serviceId}
                  </Typography>
                )}
              </Box>
            </Box>

            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Empleado asignado
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' }, flex: { xs: 'none', md: 1 }, minWidth: { xs: '100%', md: '200px' } }}>
                <TextField
                  select
                  variant="outlined"
                  value={employees.some(e => e.id === employeeId) ? employeeId : ""}
                  error={!!errors.employeeId}
                  onChange={(e) => {
                    const selectedEmployee = employees.find(emp => emp.id === e.target.value);
                    setEmployeeId(e.target.value);
                    setEmployeeName(selectedEmployee?.name || "");
                    setHasChanges(true);
                    if (errors.employeeId) {
                      setErrors(prev => ({ ...prev, employeeId: '' }));
                    }
                  }}
                  sx={{
                    width: '100%',
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: errors.employeeId ? '#d32f2f' : 'black',
                      },
                      '&:hover fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.employeeId ? '#d32f2f' : 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderWidth: '2px',
                        borderColor: errors.employeeId ? '#d32f2f' : 'black',
                      },
                    },
                  }}
                >
                  <MenuItem value="">
                    <em>Sin asignar</em>
                  </MenuItem>

                  {employees?.map(emp => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </MenuItem>
                  ))}
                </TextField>
                {errors.employeeId && (
                  <Typography
                    variant="caption"
                    sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                  >
                    {errors.employeeId}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>

          {/* Quinta fila */}
          <Box
            display="flex"
            gap={{ xs: 1.5, sm: 2, md: 3 }}
            flexDirection={{ xs: 'column', md: 'row' }}
            width="100%"
            maxWidth="800px"
            justifyContent="center"
          >
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Estado
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' }, flex: { xs: 'none', md: 1 }, minWidth: { xs: '100%', md: '200px' } }}>
                <TextField
                  select
                  variant="outlined"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as "confirmed" | "cancelled" | "completed");
                    setHasChanges(true);
                  }}
                  sx={{
                    width: '100%',
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: 'black',
                      },
                      '&:hover fieldset': {
                        borderWidth: '2px',
                        borderColor: 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderWidth: '2px',
                        borderColor: 'black',
                      },
                    },
                  }}
                >
                  <MenuItem value="all">Todas</MenuItem>
                  <MenuItem value="confirmed">Confirmada</MenuItem>
                  <MenuItem value="cancelled">Cancelada</MenuItem>
                  <MenuItem value="completed">Completada</MenuItem>
                </TextField>
              </Box>
            </Box>

            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Fecha de creación
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' }, flex: { xs: 'none', md: 1 }, minWidth: { xs: '100%', md: '200px' } }}>
                <TextField
                  disabled
                  variant="outlined"
                  value={createdAt}
                  sx={{
                    width: '100%',
                    backgroundColor: '#e9e9e9ff',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: 'black',
                      }
                    },
                  }}
                >
                </TextField>
              </Box>
            </Box>
          </Box>

          {/* Sexta fila */}
          <Box
            display="flex"
            gap={{ xs: 1.5, sm: 2, md: 3 }}
            flexDirection={{ xs: 'column', md: 'row' }}
            width="100%"
            maxWidth="800px"
            justifyContent="center"
          >
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              gap={{ xs: 0.5, md: 1 }}
              width={{ xs: '100%', md: '50%' }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: '14px', sm: '14px' },
                  textAlign: 'left',
                  fontFamily: 'Arial, sans-serif',
                  opacity: 0.9,
                }}
              >
                Fecha de modificación
              </Typography>
              <Box
                sx={{
                  display: { xs: 'none', md: 'block' },
                  flex: 1,
                  borderBottom: '3.5px dotted #ddddddff',
                  marginX: 0.3,
                }}
              />
              <Box sx={{ width: { xs: '100%', md: 'auto' }, flex: { xs: 'none', md: 1 }, minWidth: { xs: '100%', md: '200px' } }}>
                <TextField
                  disabled
                  variant="outlined"
                  value={updatedAt}
                  sx={{
                    width: '100%',
                    backgroundColor: '#e9e9e9ff',
                    '& .MuiOutlinedInput-root': {
                      height: '35px',
                      '& fieldset': {
                        borderWidth: '1px',
                        borderRadius: 0,
                        borderColor: 'black',
                      }
                    },
                  }}
                >
                </TextField>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            mt: { xs: 2, sm: 3, md: 4 },
            pt: { xs: 1, sm: 1.5, md: 2 },
            p: '10px',
            backgroundColor: 'white',
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
            "&:hover": {
              boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
            },
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '14px', sm: '16px', md: '18px' },
              mb: { xs: 1, sm: 1.5, md: 2 },
              fontWeight: 'bold',
            }}
          >
            Reservas para el día {initialDate ? initialDate.format('DD/MM/YYYY') : '...'} ↓
          </Typography>

          {initialDate ? (
            <Box
              sx={{
                maxHeight: { xs: '200px', sm: '300px', md: '400px' },
                overflowY: 'auto',
                backgroundColor: 'white',
              }}
            >
              <ReservationTable
                data={reservationsForSelectedDay}
                selectedIds={[]}
                onSelectionChange={() => { }}
                onEditReservation={undefined}
                showCheckboxes={false}
              />
            </Box>
          ) : (
            <Box
              sx={{
                p: 3,
                textAlign: 'center',
                color: 'text.secondary',
                border: '1px dashed #ccc',
                borderRadius: 1
              }}
            >
              <Typography>
                Selecciona una fecha para ver las reservas del día
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <Dialog
        open={showConfirmCloseDialog}
        onClose={() => setShowConfirmCloseDialog(false)}
        maxWidth="sm"
        fullWidth
        sx={{
          borderRadius: 0,
          '& .MuiDialog-paper': {
            margin: { xs: 1, sm: 2 },
            width: { xs: 'calc(100% - 16px)', sm: '100%' },
            borderRadius: 0,
          }
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          Confirmar cierre
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 1, mb: 2 }}>
            Tienes cambios sin guardar. ¿Estás seguro de que quieres cerrar?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setShowConfirmCloseDialog(false);
              onClose();
            }}
            variant="outlined"
            sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
          >
            Sí
          </Button>
          <Button
            onClick={() => setShowConfirmCloseDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
          >
            No
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            margin: { xs: 1, sm: 2 },
            width: { xs: 'calc(100% - 16px)', sm: '100%' },
            borderRadius: 0,
          }
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          Mensaje:
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 1, mb: 2 }}>
            La reserva ha sido guardada correctamente.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setShowSaveDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
          >
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo de confirmación de borrado */}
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
            borderRadius: 0,
          }
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          Confirmar Cancelación
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 1, mb: 2 }}>
            ¿Estás seguro de que deseas cancelar la reserva?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleDeleteReservation}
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
  );
}
