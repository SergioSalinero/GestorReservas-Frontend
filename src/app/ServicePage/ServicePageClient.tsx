// app/ServicePage/ServicePageClient.tsx
"use client";
import React, { useState, useEffect, useRef, Suspense } from "react";
import {
    Box,
    Typography,
    Button,
    TextField,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
    useMediaQuery,
    useTheme,
    Snackbar,
    Alert,
    Select,
    FormControl,
    Collapse
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { Service } from "../components/helpers";
import ServiceTable from "@/app/ServicePage/Components/ServiceTable";
import ServiceCard from "@/app/ServicePage/ServiceCard";
import Footer from "@/app/components/Footer";
import { useRouter } from "next/navigation";
import dayjs, { Dayjs } from "dayjs";
import timezone from "dayjs/plugin/timezone";
import { GET_SERVICES, POST_DELETE_SERVICES } from "@/app/utils/config";
import { formatMadridDateTime } from "@/app/utils/datetime";

export default function ServicePageClient() {

    const [services, setServices] = useState<Service[]>([]);
    const [serviceCardOpen, setServiceCardOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchField, setSearchField] = useState<"all" | "name" | "duration_minutes" | "price" | "created_date">("all");
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Service[]>([]);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [token, setToken] = useState('');
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [skippedServicesFromDeletion, setSkippedServicesFromDeletion] = useState<Service[]>([]);
    let storedToken: string | null = null;

    const router = useRouter();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    dayjs.extend(timezone);

    useEffect(() => {
        storedToken = localStorage.getItem('accessToken');

        if (!storedToken) {
            router.push('/LoginPage');
            return;
        }

        setToken(storedToken);
        fetchServices();
    }, []);

    const fetchServices = async () => {
        setIsLoading(true);
        try {
            const storedToken = localStorage.getItem('accessToken');

            if (!storedToken) {
                router.push('/LoginPage');
                return;
            }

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
            }
            else {
                if (!response.ok) {
                    throw new Error('Error loading services');
                }

                const data = await response.json();
                setServices(data.servicesData);
            }

        } catch (error) {
            console.error("Error fetching services:", error);
            setAlertMessage("Error al cargar los servicios");
            setShowErrorAlert(true);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para refrescar los servicios después de cambios
    const refreshServices = async () => {
        try {
            await fetchServices();
            setSelectedIds([]);
        } catch (error) {
            console.error("Error refreshing services:", error);
        }
    };

    // Función para normalizar texto eliminando acentos
    const normalizeText = (text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, ''); // Elimina los diacríticos (acentos)
    };

    const filteredServices = services?.filter((service) => {
        // Validación de campos para evitar errores con null/undefined
        if (!service) return false;

        // Búsqueda por campo específico
        const normalizedQuery = normalizeText(searchQuery);
        let matchSearch = searchQuery === "";

        if (!matchSearch) {
            switch (searchField) {
                case "name":
                    matchSearch = normalizeText(service.name || "").includes(normalizedQuery);
                    break;
                case "duration_minutes":
                    matchSearch = (service.duration_minutes || 0).toString().includes(searchQuery);
                    break;
                case "price":
                    matchSearch = (service.price || 0).toString().includes(searchQuery);
                    break;
                case "created_date":
                    const createdDate = formatMadridDateTime(service.created_at, 'DD/MM/YYYY');
                    matchSearch = createdDate.includes(searchQuery);
                    break;
                case "all":
                default:
                    // Búsqueda unificada en todos los campos (comportamiento original)
                    matchSearch =
                        normalizeText(service.name || "").includes(normalizedQuery) ||
                        (service.duration_minutes || 0).toString().includes(searchQuery) ||
                        (service.price || 0).toString().includes(searchQuery);
                    break;
            }
        }

        return matchSearch;
    });

    const handleEditService = (service: Service) => {
        setEditingService(service);
        setServiceCardOpen(true);
    };

    const handleNewService = () => {
        setEditingService(null);
        setServiceCardOpen(true);
    };

    const handleCloseServiceCard = () => {
        setServiceCardOpen(false);
        setEditingService(null);
    };

    const handleDeleteSelected = () => {
        if (selectedIds.length === 0) return;
        setShowDeleteDialog(true);
    };

    const confirmDeleteSelected = async () => {
        if (selectedIds.length === 0) return;

        try {
            setIsLoading(true);
            setShowDeleteDialog(false);

            // Crear array con los IDs de los servicios seleccionados
            const servicesData = selectedIds;

            const response = await fetch(POST_DELETE_SERVICES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ servicesData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    const data = await response.json();

                    setShowDeleteDialog(false);

                    setSkippedServicesFromDeletion(data.skipped || []);

                    setSelectedIds([]);
                    await refreshServices();

                    return;
                }

                setSelectedIds([]);

                setAlertMessage(`${selectedIds.length} servicio(s) eliminado(s) correctamente`);
                setShowSuccessAlert(true);
                await refreshServices();
            }

        } catch (error) {
            console.error("Error eliminando servicios:", error);
            setAlertMessage("Error al eliminar servicios");
            setShowErrorAlert(true);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <Box
                sx={{
                    p: { xs: 0.5, sm: 1.5 },
                    overflowX: "hidden",
                    width: "100%",
                    boxSizing: "border-box",
                    minHeight: { xs: 'calc(100vh - 120px)', sm: 'auto' },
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
                            display: 'flex',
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
                            onClick={handleNewService}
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
                                    const serviceToEdit = services.find(s => s.id === selectedIds[0].id);
                                    if (serviceToEdit) {
                                        handleEditService(serviceToEdit);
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
                            onClick={handleDeleteSelected}
                            disabled={selectedIds.length === 0}
                        >
                            Eliminar {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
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
                                    <MenuItem value="duration_minutes">Duración</MenuItem>
                                    <MenuItem value="price">Precio</MenuItem>
                                    <MenuItem value="created_date">Fecha</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                placeholder={
                                    searchField === "all" ? "Buscar servicios..." :
                                        searchField === "name" ? "Buscar por nombre..." :
                                            searchField === "duration_minutes" ? "Buscar por duración..." :
                                                searchField === "price" ? "Buscar por precio..." :
                                                    searchField === "created_date" ? "Buscar por fecha..." :
                                                        "Buscar servicios..."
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
                    </Box>
                </Box>

                {/* Visualización de la tabla */}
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
                        <ServiceTable
                            data={filteredServices}
                            selectedIds={selectedIds}
                            onSelectionChange={setSelectedIds}
                            onEditService={handleEditService}
                            showCheckboxes={true}
                        />
                    </Box>
                )}

                {/* Service Card Dialog */}
                <Dialog
                    open={!!serviceCardOpen}
                    onClose={handleCloseServiceCard}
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
                        <ServiceCard
                            service={editingService}
                            onClose={handleCloseServiceCard}
                            onServiceUpdated={refreshServices}
                            storedToken={token}
                        />
                    </DialogContent>
                </Dialog>

                {/* Diálogo de eliminación */}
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
                            ¿Estás seguro de que deseas eliminar {selectedIds.length} servicio{selectedIds.length > 1 ? 's' : ''}? Esta acción no se puede deshacer.
                        </Typography>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button
                            onClick={confirmDeleteSelected}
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

            <Footer />
        </Suspense>
    );
}
