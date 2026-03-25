import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    CircularProgress,
    MenuItem,
} from "@mui/material";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { Service } from "../components/helpers";
import { useRouter } from "next/navigation";
import { POST_SERVICE, POST_EDIT_SERVICE, POST_DELETE_SERVICES, GET_SERVICE_BY_ID } from "../utils/config";
import { formatMadridDateTime } from "@/app/utils/datetime";

interface Props {
    service: Service | null,
    onClose: () => void,
    onServiceUpdated?: () => Promise<void>,
    storedToken: string,
}

export default function ServiceCard({ service, onClose, onServiceUpdated, storedToken }: Props) {
    const [id, setId] = useState(service?.id || "");
    const [name, setName] = useState(service?.name || "");
    const [durationMinutes, setDurationMinutes] = useState(service?.duration_minutes || 30);
    const [price, setPrice] = useState(service?.price || 0);
    const [isActive, setIsActive] = useState(service?.is_active ?? true);
    const [createdAt, setCreatedAt] = useState(formatMadridDateTime(service?.created_at, 'DD/MM/YYYY HH:mm'));
    const [updatedAt, setUpdatedAt] = useState(formatMadridDateTime(service?.updated_at, 'DD/MM/YYYY HH:mm'));
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
    const [isService, setIsService] = useState(!!service?.id);
    const [isSaving, setIsSaving] = useState(false);
    const [showSaveDialog, setShowSaveDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [alertMessage, setAlertMessage] = useState("");
    const [skippedServicesFromDeletion, setSkippedServicesFromDeletion] = useState<Service[]>([]);

    const router = useRouter();


    useEffect(() => {
        const storedToken = localStorage.getItem('accessToken');

        if (!storedToken) {
            router.push('/LoginPage');
            return;
        }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            if (service?.name == "") {
                try {
                    const response = await fetch(`${GET_SERVICE_BY_ID}?id=${service?.id}`, {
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
                        if (!response.ok) {
                            throw new Error('Error loading services');
                        }

                        const data = await response.json();
                        const serviceData = data.servicesData;

                        setName(serviceData.name);
                        setDurationMinutes(serviceData.duration_minutes);
                        setPrice(serviceData.price);
                        setIsActive(serviceData.is_active);
                        setCreatedAt(formatMadridDateTime(serviceData.created_at, 'DD/MM/YYYY HH:mm'));
                        setUpdatedAt(formatMadridDateTime(serviceData.updated_at, 'DD/MM/YYYY HH:mm'));

                        service.name = serviceData.name;
                        service.duration_minutes = serviceData.duration_minutes;
                        service.price = serviceData.price;
                        service.is_active = serviceData.is_active;
                        service.created_at = serviceData.created_at;
                        service.updated_at = serviceData.updated_at;

                        setHasChanges(false);
                    }

                } catch (error) {
                    console.error("Error fetching services:", error);
                    setAlertMessage("Error al cargar los servicios");
                    setShowErrorAlert(true);
                }
            }
        }

        fetchData();
    }, [service]);

    useEffect(() => {
        const checkChanges = () => {
            if (!service) {
                setHasChanges(name !== "" || durationMinutes !== 30 || price !== 0 || isActive !== true);
                return;
            }

            const changes = (
                name !== service.name ||
                durationMinutes !== service.duration_minutes ||
                price !== service.price ||
                isActive !== service.is_active
            );
            setHasChanges(changes);
        };

        checkChanges();
    }, [name, durationMinutes, price, isActive, service]);

    const saveService = async () => {
        setIsSaving(true);

        if (!name.trim() || price < 0) {
            setErrors({
                name: !name.trim() ? "El nombre es obligatorio" : "",
                price: price < 0 ? "El precio no puede ser negativo" : "",
            });
            setIsSaving(false);
            return;
        }

        try {
            const response = await fetch(isService ? POST_EDIT_SERVICE : POST_SERVICE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    servicesData: {
                        id: id,
                        name: name,
                        duration_minutes: durationMinutes,
                        price: price,
                        is_active: isActive,
                        created_at: createdAt,
                        updated_at: updatedAt,
                    }
                })
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    const data = await response.json();

                    const fieldErrors: { [key: string]: string } = {};

                    // Mapear código de error a campo específico
                    const errorCodeToField: { [key: number]: string } = {
                        3001: 'name',
                    };

                    if (data.code != 3000) {
                        const field = errorCodeToField[data.code];
                        if (field) {
                            fieldErrors[field] = data.error;
                        }
                    }

                    setErrors(fieldErrors);
                    setIsSaving(false);
                    setShowErrorAlert(true);
                    setAlertMessage("Error al guardar el servicio");
                } else {
                    setShowSuccessAlert(true);
                    setAlertMessage("Servicio guardado con éxito");
                    setShowSaveDialog(true);
                    setHasChanges(false);
                    //setIsSaving(false);
                    setErrors({});

                    await onServiceUpdated?.();

                    onClose();
                }
            }
        } catch (error) {
            console.error('Error guardando servicio:', error);
            setShowErrorAlert(true);
            setIsSaving(false);
        }
    };

    // Función para eliminar el servicio
    const handleDeleteService = async () => {
        if (!id) return;
        setIsDeleting(true);
        setShowDeleteDialog(false);

        try {
            // Crear array con el ID del servicio a eliminar
            const servicesData = [service];

            const response = await fetch(POST_DELETE_SERVICES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ servicesData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }

            if (!response.ok) {
                const data = await response.json();

                setShowDeleteDialog(false);

                setSkippedServicesFromDeletion(data.skipped || []);

                setIsDeleting(false);
                await onServiceUpdated?.();

                return;
            }

            setShowSuccessAlert(true);
            setAlertMessage("Servicio eliminado con éxito");
            setIsDeleting(false);

            if (onServiceUpdated) {
                await onServiceUpdated();
            }

            onClose();
        } catch (error) {
            console.error('Error eliminando servicio:', error);
            setShowErrorAlert(true);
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
                            {isService ? "Ficha de servicio" : "Nuevo servicio"}
                        </Typography>
                    </Box>

                    <Box display="flex" gap={1}>
                        <Button
                            variant="outlined"
                            disabled={!isService}
                            onClick={() => setShowDeleteDialog(true)}
                            sx={{
                                height: '40px',
                                minWidth: '120px',
                                borderColor: isService ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isService ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isService ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: '14px',
                                '&:hover': {
                                    backgroundColor: isService ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            Eliminar servicio
                        </Button>

                        <Button
                            variant="outlined"
                            onClick={saveService}
                            disabled={isSaving || !hasChanges}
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
                            {isService ? "Ficha de servicio" : "Nuevo servicio"}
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
                            disabled={!isService}
                            onClick={() => setShowDeleteDialog(true)}
                            sx={{
                                height: { xs: '32px', sm: '36px' },
                                flex: { xs: 1, sm: 'none' },
                                minWidth: { sm: '120px' },
                                borderColor: isService ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isService ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isService ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: { xs: '12px', sm: '14px' },
                                '&:hover': {
                                    backgroundColor: isService ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            {isDeleting ? (
                                <CircularProgress size={16} />
                            ) : (
                                'Eliminar servicio'
                            )}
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
                                onClick={saveService}
                                disabled={isSaving || !hasChanges}
                                sx={{
                                    height: { xs: '32px', sm: '36px' },
                                    flex: 1,
                                    minWidth: { sm: '80px' },
                                    borderColor: '#363636ff',
                                    backgroundColor: 'transparent',
                                    textTransform: 'none',
                                    borderRadius: 0,
                                    color: 'black',
                                    fontSize: { xs: '12px', sm: '14px' },
                                    '&:hover': {
                                        backgroundColor: '#e1e1e1ff',
                                    },
                                    '&:disabled': {
                                        color: 'rgba(0, 0, 0, 0.26)',
                                        borderColor: 'rgba(0, 0, 0, 0.26)',
                                    },
                                }}
                            >
                                {isSaving ? <CircularProgress size={16} /> : 'Guardar'}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                ID:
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
                                value={id || "Sin asignar"}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Nombre:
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
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Nombre del servicio"
                                    sx={{
                                        width: { xs: '100%', md: '200px' },
                                        '& .MuiOutlinedInput-root': {
                                            height: '35px',
                                            '& fieldset': {
                                                borderWidth: '1px',
                                                borderRadius: 0,
                                                borderColor: errors.name ? '#d32f2f' : 'black',
                                            },
                                            '&:hover fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.name ? '#d32f2f' : 'black',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.name ? '#d32f2f' : 'black',
                                            },
                                        },
                                    }}
                                />
                                {errors.name && (
                                    <Typography
                                        variant="caption"
                                        sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                    >
                                        {errors.name}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Duración (min):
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
                                {/* Temporalmente se bloquea la duración fija a 30 minutos */}
                                {/* <TextField
                                    select
                                    variant="outlined"
                                    value={durationMinutes}
                                    onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
                                    sx={{
                                        width: { xs: '100%', md: '200px' },
                                        '& .MuiOutlinedInput-root': {
                                            height: '35px',
                                            '& fieldset': {
                                                borderWidth: '1px',
                                                borderRadius: 0,
                                                borderColor: errors.durationMinutes ? '#d32f2f' : 'black',
                                            },
                                            '&:hover fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.durationMinutes ? '#d32f2f' : 'black',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.durationMinutes ? '#d32f2f' : 'black',
                                            },
                                        },
                                    }}
                                >
                                    {[30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480].map((minutes) => (
                                        <MenuItem key={minutes} value={minutes}>
                                            {minutes} min ({Math.floor(minutes / 60)}h {minutes % 60 > 0 ? `${minutes % 60}m` : ''})
                                        </MenuItem>
                                    ))}
                                </TextField> */}

                                <TextField
                                    variant="outlined"
                                    value="30 min"
                                    disabled
                                    sx={{
                                        width: { xs: '100%', md: '200px' },
                                        '& .MuiOutlinedInput-root': {
                                            height: '35px',
                                            '& fieldset': {
                                                borderWidth: '1px',
                                                borderRadius: 0,
                                                borderColor: errors.durationMinutes ? '#d32f2f' : 'black',
                                            },
                                            '&:hover fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.durationMinutes ? '#d32f2f' : 'black',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.durationMinutes ? '#d32f2f' : 'black',
                                            },
                                        },
                                    }}
                                />
                                {errors.durationMinutes && (
                                    <Typography
                                        variant="caption"
                                        sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                    >
                                        {errors.durationMinutes}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Precio (€):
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
                                    value={price}
                                    onChange={(e) => setPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                                    inputProps={{
                                        min: 0,
                                        step: 0.01
                                    }}
                                    sx={{
                                        width: { xs: '100%', md: '200px' },
                                        '& .MuiOutlinedInput-root': {
                                            height: '35px',
                                            '& fieldset': {
                                                borderWidth: '1px',
                                                borderRadius: 0,
                                                borderColor: errors.price ? '#d32f2f' : 'black',
                                            },
                                            '&:hover fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.price ? '#d32f2f' : 'black',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.price ? '#d32f2f' : 'black',
                                            },
                                        },
                                    }}
                                />
                                {errors.price && (
                                    <Typography
                                        variant="caption"
                                        sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                    >
                                        {errors.price}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    </Box>

                    {/* Tercera fila - Estado */}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Estado:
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
                                select
                                variant="outlined"
                                value={isActive ? 'active' : 'inactive'}
                                onChange={(e) => setIsActive(e.target.value === 'active')}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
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
                                <MenuItem value="active">Activo</MenuItem>
                                <MenuItem value="inactive">Inactivo</MenuItem>
                            </TextField>
                        </Box>

                        <Box
                            display="flex"
                            flexDirection={{ xs: 'column', md: 'row' }}
                            alignItems={{ xs: 'flex-start', md: 'center' }}
                            gap={{ xs: 0.5, md: 1 }}
                            width={{ xs: '100%', md: '50%' }}
                        >
                            {/* Espacio vacío para mantener simetría */}
                        </Box>
                    </Box>

                    {/* Cuarta fila - Información del sistema */}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Creado:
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
                                value={createdAt}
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
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Actualizado:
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
                                value={updatedAt}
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

            {/* Diálogo de confirmación de eliminación */}
            <Dialog
                open={showDeleteDialog}
                onClose={() => setShowDeleteDialog(false)}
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
                    Confirmar Eliminación
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ mt: 1, mb: 2 }}>
                        ¿Estás seguro de que deseas eliminar este servicio? Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleDeleteService}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        Sí
                    </Button>
                    <Button
                        onClick={() => setShowDeleteDialog(false)}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        No
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={skippedServicesFromDeletion.length > 0}
                onClose={() => setSkippedServicesFromDeletion([])}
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
                    Confirmar Eliminación
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ mt: 1, mb: 2 }}>
                        No se puede eliminar el servicio debido a que está siendo usado reservas confirmadas.
                    </Typography>
                    {/* Lista de servicios NO eliminados */}
                    {skippedServicesFromDeletion.length > 0 && (
                        <>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
                                Servicios no eliminados:
                            </Typography>

                            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                                {skippedServicesFromDeletion.map((service, index) => (
                                    <li key={index}>
                                        <Typography>{service.name}</Typography>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={() => setSkippedServicesFromDeletion([])}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        Aceptar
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
