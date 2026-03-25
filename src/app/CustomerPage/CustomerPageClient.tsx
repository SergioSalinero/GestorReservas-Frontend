// app/CustomerPage/CustomerPageClient.tsx
"use client";
import React, { useState, useEffect, useRef, Suspense } from "react";
import {
    Box,
    Typography,
    Button,
    TextField,
    MenuItem,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    CircularProgress,
    Menu,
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
import { Customer } from "../components/helpers";
import CustomerTable from "./Components/CustomerTable";
import CustomerFilters from "./Components/CustomerFilters";
import CustomerCard from "./CustomerCard";
import Footer from "@/app/components/Footer";
import { useRouter } from "next/navigation";
import dayjs, { Dayjs } from "dayjs";
import timezone from "dayjs/plugin/timezone";
import { GET_CUSTOMERS, POST_DELETE_CUSTOMERS } from "@/app/utils/config";
import { formatMadridDateTime, parseMadridDateTime } from "@/app/utils/datetime";

export default function CustomerPageClient() {

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [customerCardOpen, setCustomerCardOpen] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchField, setSearchField] = useState<"all" | "name" | "phone_number" | "num_warnings" | "status" | "created_date">("all");
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "blocked">("all");
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Customer[]>([]);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [token, setToken] = useState('');
    const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [skippedCustomersFromDeletion, setSkippedCustomersFromDeletion] = useState<Customer[]>([]);
    const searchInputRef = useRef<HTMLInputElement>(null);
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
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setIsLoading(true);
        try {
            const storedToken = localStorage.getItem('accessToken');

            if (!storedToken) {
                router.push('/LoginPage');
                return;
            }

            const response = await fetch(GET_CUSTOMERS, {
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
                    throw new Error('Error loading profile');
                }

                const data = await response.json();
                setCustomers(data.customersData);
            }

        } catch (error) {
            console.error("Error fetching customers:", error);
            setAlertMessage("Error al cargar los clientes");
            setShowErrorAlert(true);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para refrescar los clientes después de cambios
    const refreshCustomers = async () => {
        try {
            // Aquí iría la llamada a la API real
            await fetchCustomers();
            setSelectedIds([]);
        } catch (error) {
            console.error("Error refreshing customers:", error);
        }
    };

    // Función para normalizar texto eliminando acentos
    const normalizeText = (text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, ''); // Elimina los diacríticos (acentos)
    };

    const filteredCustomers = customers?.filter((customer) => {
        // Validación de campos para evitar errores con null/undefined
        if (!customer) return false;

        // Búsqueda por campo específico
        const normalizedQuery = normalizeText(searchQuery);
        let matchSearch = searchQuery === "";

        if (!matchSearch) {
            switch (searchField) {
                case "name":
                    matchSearch = normalizeText(customer.name || "").includes(normalizedQuery);
                    break;
                case "phone_number":
                    matchSearch = (customer.phone_number || "").toString().includes(searchQuery);
                    break;
                case "num_warnings":
                    matchSearch = (customer.num_warnings || 0).toString().includes(searchQuery);
                    break;
                case "status":
                    const statusText = customer.is_blocked ? "bloqueado" : "activo";
                    matchSearch = normalizeText(statusText).includes(normalizedQuery);
                    break;
                case "created_date":
                    const createdDate = formatMadridDateTime(customer.created_at, 'DD/MM/YYYY');
                    matchSearch = createdDate.includes(searchQuery);
                    break;
                case "all":
                default:
                    // Búsqueda unificada en todos los campos (comportamiento original)
                    matchSearch =
                        normalizeText(customer.name || "").includes(normalizedQuery) ||
                        (customer.phone_number || "").toString().includes(searchQuery) ||
                        (customer.num_warnings || 0).toString().includes(searchQuery) ||
                        normalizeText(customer.is_blocked ? "bloqueado" : "activo").includes(normalizedQuery) ||
                        normalizeText(customer.blocked_reason || "").includes(normalizedQuery);
                    break;
            }
        }

        const matchStatus = statusFilter === "all" ||
            (statusFilter === "active" && !customer.is_blocked) ||
            (statusFilter === "blocked" && customer.is_blocked);

        const date = parseMadridDateTime(customer.created_at);

        const matchDate = !date ||
            (!startDate || date.isSame(startDate, "day") || date.isAfter(startDate)) &&
            (!endDate || date.isSame(endDate, "day") || date.isBefore(endDate));

        return matchSearch && matchStatus && matchDate;
    });



    const handleEditCustomer = (customer: Customer) => {
        setEditingCustomer(customer);
        setCustomerCardOpen(true);
    };

    const handleNewCustomer = () => {
        setEditingCustomer(null);
        setCustomerCardOpen(true);
    };

    const handleCloseCustomerCard = () => {
        setCustomerCardOpen(false);
        setEditingCustomer(null);
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        setMenuAnchorEl(event.currentTarget);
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

            // Crear array con los IDs de los clientes seleccionados
            const customerData = selectedIds;

            const response = await fetch(POST_DELETE_CUSTOMERS, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ customerData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    const data = await response.json();

                    setShowDeleteDialog(false);
                    setSkippedCustomersFromDeletion(data.skipped || []);

                    setSelectedIds([]);
                    await refreshCustomers();

                    return;
                }

                setSelectedIds([]);

                setAlertMessage(`Clientes eliminados correctamente`);
                setShowSuccessAlert(true);
                await refreshCustomers();
            }
        } catch (error) {
            console.error("Error eliminando clientes:", error);
            setAlertMessage("Error al eliminar clientes");
            setShowErrorAlert(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMenuClose = () => {
        setMenuAnchorEl(null);
    };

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
                            onClick={handleNewCustomer}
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
                                    const customerToEdit = customers.find(c => c.id === selectedIds[0].id);
                                    if (customerToEdit) {
                                        handleEditCustomer(customerToEdit);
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
                                    <MenuItem value="phone_number">Teléfono</MenuItem>
                                    <MenuItem value="num_warnings">Nº Avisos</MenuItem>
                                    <MenuItem value="status">Estado</MenuItem>
                                    <MenuItem value="created_date">Fecha</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                placeholder={
                                    searchField === "all" ? "Buscar clientes..." :
                                        searchField === "name" ? "Buscar por nombre..." :
                                            searchField === "phone_number" ? "Buscar por teléfono..." :
                                                searchField === "num_warnings" ? "Buscar por número de avisos..." :
                                                    searchField === "status" ? "Buscar por estado..." :
                                                        searchField === "created_date" ? "Buscar por fecha..." :
                                                            "Buscar clientes..."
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

                {/* Panel de filtros */}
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
                        <CustomerFilters
                            statusFilter={statusFilter}
                            onStatusChange={setStatusFilter}
                            startDate={startDate}
                            endDate={endDate}
                            onStartDateChange={setStartDate}
                            onEndDateChange={setEndDate}
                        />
                    </Box>
                </Collapse>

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
                        <CustomerTable
                            data={filteredCustomers}
                            selectedIds={selectedIds}
                            onSelectionChange={setSelectedIds}
                            onEditCustomer={handleEditCustomer}
                            showCheckboxes={true}
                        />
                    </Box>
                )}

                {/* Customer Card Dialog */}
                <Dialog
                    open={customerCardOpen}
                    onClose={() => setCustomerCardOpen(false)}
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
                        <CustomerCard
                            customer={editingCustomer}
                            onClose={handleCloseCustomerCard}
                            onCustomerUpdated={refreshCustomers}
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
                            ¿Estás seguro de que deseas eliminar {selectedIds.length} cliente{selectedIds.length > 1 ? 's' : ''}? Esta acción no se puede deshacer.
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
                    open={skippedCustomersFromDeletion.length > 0}
                    onClose={() => setSkippedCustomersFromDeletion([])}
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
                            No se puede eliminar el cliente debido a que tiene reservas confirmadas.
                        </Typography>
                        {/* Lista de clientes NO eliminados */}
                        {skippedCustomersFromDeletion.length > 0 && (
                            <>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
                                    Clientes no eliminados:
                                </Typography>

                                <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                                    {skippedCustomersFromDeletion.map((customer, index) => (
                                        <li key={index}>
                                            <Typography>{customer.name}</Typography>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button
                            onClick={() => setSkippedCustomersFromDeletion([])}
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
