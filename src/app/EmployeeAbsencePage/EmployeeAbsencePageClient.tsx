// app/EmployeeAbsencePage/EmployeeAbsencePageClient.tsx
"use client";
import React, { useEffect, useState, useRef, Suspense } from "react";
import {
    Box,
    Button,
    TextField,
    Typography,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    CircularProgress,
    Snackbar,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    useTheme,
    useMediaQuery
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';
import { EmployeeAbsence, Employee } from "../components/helpers";
import EmployeeAbsenceTable from "./Components/EmployeeAbsenceTable";
import EmployeeAbsenceCard from "./EmployeeAbsenceCard";
import Footer from "@/app/components/Footer";
import { useRouter, useSearchParams } from "next/navigation";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import { GET_EMPLOYEES, GET_EMPLOYEE_ABSENCES, POST_DELETE_EMPLOYEE_ABSENCES } from "../utils/config";
import { formatMadridDateTime } from "@/app/utils/datetime";

export default function EmployeeAbsencePageClient() {

    const [absences, setAbsences] = useState<EmployeeAbsence[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [absenceCardOpen, setAbsenceCardOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchField, setSearchField] = useState<"all" | "employee_name" | "reason" | "initial_datetime" | "final_datetime">("all");
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [editingAbsence, setEditingAbsence] = useState<EmployeeAbsence | null>(null);
    const [token, setToken] = useState('');
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [filterEmployeeId, setFilterEmployeeId] = useState<string>("");
    const searchInputRef = useRef<HTMLInputElement>(null);
    let storedToken: string | null = null;

    const router = useRouter();
    const searchParams = useSearchParams();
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

        // Get employee filter from URL
        const employeeId = searchParams.get('employeeId');
        if (employeeId) {
            setFilterEmployeeId(employeeId);
        }

        fetchEmployees();
        fetchAbsences();
    }, []);

    // Set search field and query when employees are loaded and we have a filter
    useEffect(() => {
        if (filterEmployeeId && employees.length > 0 && searchQuery === "") {
            const employee = employees.find(e => e.id === filterEmployeeId);
            if (employee) {
                setSearchField("employee_name");
                setSearchQuery(employee.name);
            }
        }
    }, [employees, filterEmployeeId]);

    const fetchEmployees = async () => {
        try {
            const storedToken = localStorage.getItem('accessToken');

            if (!storedToken) {
                router.push('/LoginPage');
                return;
            }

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
            }
            else {
                const data = await response.json();
                if (data.employeesData) {
                    setEmployees(data.employeesData);
                }
            }

        } catch (error) {
            console.error("Error fetching employees:", error);
        }
    };

    const fetchAbsences = async () => {
        setIsLoading(true);
        try {
            const storedToken = localStorage.getItem('accessToken');

            if (!storedToken) {
                router.push('/LoginPage');
                return;
            }

            const response = await fetch(GET_EMPLOYEE_ABSENCES, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${storedToken}`,
                },
                cache: "no-store"
            });

            if (response.status === 401) {
                router.push('/LoginPage');
            }
            else {
                const data = await response.json();
                if (data.employeeAbsencesData) {
                    setAbsences(data.employeeAbsencesData);
                }
            }

        } catch (error) {
            console.error("Error fetching absences:", error);
            setAlertMessage("Error al cargar las ausencias");
            setShowErrorAlert(true);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para refrescar las ausencias después de cambios
    const refreshAbsences = async () => {
        try {
            await fetchAbsences();
        } catch (error) {
            console.error("Error refreshing absences:", error);
        }
    };

    const normalizeText = (text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    };

    const getEmployeeName = (employeeId: string): string => {
        const employee = employees.find(e => e.id === employeeId);
        return employee?.name || "";
    };

    const filteredAbsences = absences?.filter((absence) => {
        // Validación de campos para evitar errores con null/undefined
        if (!absence) return false;

        // Search filter
        const normalizedQuery = normalizeText(searchQuery);
        let matchSearch = searchQuery === "";

        if (!matchSearch) {
            switch (searchField) {
                case "employee_name":
                    const employeeName = getEmployeeName(absence.employee_id);
                    matchSearch = normalizeText(employeeName).includes(normalizedQuery);
                    break;
                case "reason":
                    matchSearch = normalizeText(absence.reason || "").includes(normalizedQuery);
                    break;
                case "initial_datetime":
                    const initialDate = formatMadridDateTime(absence.initial_datetime, 'DD/MM/YYYY HH:mm');
                    matchSearch = normalizeText(initialDate).includes(normalizedQuery);
                    break;
                case "final_datetime":
                    const finalDate = formatMadridDateTime(absence.final_datetime, 'DD/MM/YYYY HH:mm');
                    matchSearch = normalizeText(finalDate).includes(normalizedQuery);
                    break;
                default:
                    matchSearch = (
                        normalizeText(getEmployeeName(absence.employee_id)).includes(normalizedQuery) ||
                        normalizeText(absence.reason || "").includes(normalizedQuery) ||
                        normalizeText(formatMadridDateTime(absence.initial_datetime, 'DD/MM/YYYY HH:mm')).includes(normalizedQuery) ||
                        normalizeText(formatMadridDateTime(absence.final_datetime, 'DD/MM/YYYY HH:mm')).includes(normalizedQuery)
                    );
            }
        }

        return matchSearch;
    });

    const handleEditAbsence = (absence: EmployeeAbsence) => {
        setEditingAbsence(absence);
        setAbsenceCardOpen(true);
    };

    const handleNewAbsence = () => {
        setEditingAbsence(null);
        setAbsenceCardOpen(true);
    };

    const handleCloseAbsenceCard = () => {
        setAbsenceCardOpen(false);
        setEditingAbsence(null);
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

            // Crear array con los IDs de las ausencias seleccionadas
            const employeeAbsencesData = selectedIds.map(id => ({ id }));

            const response = await fetch(POST_DELETE_EMPLOYEE_ABSENCES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ employeeAbsencesData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }

            if (!response.ok) {
                throw new Error('Error al eliminar ausencias');
            }

            setAlertMessage(`${selectedIds.length} ausencia(s) eliminada(s) correctamente`);
            setShowSuccessAlert(true);
            setSelectedIds([]);
            await refreshAbsences();

        } catch (error) {
            console.error('Error deleting absences:', error);
            setAlertMessage("Error al eliminar las ausencias");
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
                            onClick={handleNewAbsence}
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
                                    const absenceToEdit = absences.find(a => a.id === selectedIds[0]);
                                    if (absenceToEdit) {
                                        handleEditAbsence(absenceToEdit);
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
                                    backgroundColor: selectedIds.length > 0 ? 'rgba(211, 47, 47, 0.08)' : '#e6e9eeff',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                }
                            }}
                            startIcon={<DeleteIcon />}
                            disabled={selectedIds.length === 0}
                            onClick={handleDeleteSelected}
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
                                    <MenuItem value="employee_name">Empleado</MenuItem>
                                    <MenuItem value="reason">Motivo</MenuItem>
                                    <MenuItem value="initial_datetime">Fecha inicio</MenuItem>
                                    <MenuItem value="final_datetime">Fecha fin</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                placeholder={
                                    searchField === "all" ? "Buscar ausencias..." :
                                        searchField === "employee_name" ? "Buscar por empleado..." :
                                            searchField === "reason" ? "Buscar por motivo..." :
                                                searchField === "initial_datetime" ? "Buscar por fecha inicio..." :
                                                    searchField === "final_datetime" ? "Buscar por fecha fin..." :
                                                        "Buscar ausencias..."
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
                                        searchInputRef.current?.blur();
                                    }
                                }}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Tabla de ausencias */}
                <Box sx={{ mt: { xs: 1, sm: 1.5, md: 2 } }}>
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <EmployeeAbsenceTable
                            data={filteredAbsences}
                            employees={employees}
                            selectedIds={selectedIds}
                            onSelectionChange={setSelectedIds}
                            onEditAbsence={handleEditAbsence}
                        />
                    )}
                </Box>

                {/* Dialog para crear/editar ausencia */}
                <Dialog
                    open={absenceCardOpen}
                    onClose={() => handleCloseAbsenceCard()}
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
                        <EmployeeAbsenceCard
                            absence={editingAbsence}
                            employees={employees}
                            //filterEmployeeId={filterEmployeeId}
                            onClose={handleCloseAbsenceCard}
                            onAbsenceUpdated={refreshAbsences}
                            storedToken={token}
                        />
                    </DialogContent>
                </Dialog>

                {/* Dialog de confirmación de eliminación */}
                <Dialog
                    open={showDeleteDialog}
                    onClose={() => setShowDeleteDialog(false)}
                    PaperProps={{
                        sx: {
                            borderRadius: 0,
                            minWidth: { xs: '280px', sm: '400px' },
                        }
                    }}
                >
                    <DialogTitle sx={{ fontSize: { xs: '16px', sm: '20px' } }}>
                        Confirmar eliminación
                    </DialogTitle>
                    <DialogContent>
                        <Typography sx={{ fontSize: { xs: '13px', sm: '14px' } }}>
                            ¿Estás seguro de que deseas eliminar {selectedIds.length} ausencia(s)?
                        </Typography>
                    </DialogContent>
                    <DialogActions sx={{ padding: 2, gap: 1 }}>
                        <Button
                            onClick={() => setShowDeleteDialog(false)}
                            variant="outlined"
                            sx={{
                                borderColor: '#363636ff',
                                color: 'black',
                                textTransform: 'none',
                                borderRadius: 0,
                                fontSize: { xs: '12px', sm: '14px' },
                                '&:hover': {
                                    backgroundColor: '#e1e1e1ff',
                                },
                            }}
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={confirmDeleteSelected}
                            variant="outlined"
                            sx={{
                                borderColor: '#d32f2fff',
                                color: '#d32f2fff',
                                textTransform: 'none',
                                borderRadius: 0,
                                fontSize: { xs: '12px', sm: '14px' },
                                '&:hover': {
                                    backgroundColor: '#ffe6e6ff',
                                },
                            }}
                        >
                            Eliminar
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>

            {/* Alertas de éxito y error */}
            <Snackbar
                open={showSuccessAlert}
                autoHideDuration={3000}
                onClose={() => setShowSuccessAlert(false)}
                sx={{ mt: { xs: 7, sm: 8, md: 2 } }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setShowSuccessAlert(false)}
                    severity="success"
                    sx={{
                        width: '100%',
                        borderRadius: 0,
                        fontSize: { xs: '13px', sm: '14px' },
                    }}
                >
                    {alertMessage}
                </Alert>
            </Snackbar>

            <Snackbar
                open={showErrorAlert}
                autoHideDuration={3000}
                onClose={() => setShowErrorAlert(false)}
                sx={{ mt: { xs: 7, sm: 8, md: 2 } }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setShowErrorAlert(false)}
                    severity="error"
                    sx={{
                        width: '100%',
                        borderRadius: 0,
                        fontSize: { xs: '13px', sm: '14px' },
                    }}
                >
                    {alertMessage}
                </Alert>
            </Snackbar>

            <Footer />
        </Suspense>
    );
}
