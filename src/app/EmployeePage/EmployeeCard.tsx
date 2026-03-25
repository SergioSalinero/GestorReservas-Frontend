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
import { Employee } from "../components/helpers";
import { useRouter } from "next/navigation";
import { GET_EMPLOYEE_BY_ID, POST_EMPLOYEE, POST_EDIT_EMPLOYEE, POST_DELETE_EMPLOYEES } from "../utils/config";
import { formatMadridDateTime } from "@/app/utils/datetime";

interface Props {
    employee: Employee | null,
    onClose: () => void,
    onEmployeeUpdated?: () => Promise<void>,
    storedToken: string,
}

export default function EmployeeCard({ employee, onClose, onEmployeeUpdated, storedToken }: Props) {
    const [id, setId] = useState(employee?.id || "");
    const [name, setName] = useState(employee?.name || "");
    const [isActive, setIsActive] = useState(employee?.is_active ?? true);
    const [createdAt, setCreatedAt] = useState(formatMadridDateTime(employee?.created_at, 'DD/MM/YYYY HH:mm'));
    const [updatedAt, setUpdatedAt] = useState(formatMadridDateTime(employee?.updated_at, 'DD/MM/YYYY HH:mm'));
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
    const [isEmployee, setIsEmployee] = useState(!!employee?.id);
    const [isSaving, setIsSaving] = useState(false);
    const [showSaveDialog, setShowSaveDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [showDeleteSuccessDialog, setShowDeleteSuccessDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [alertMessage, setAlertMessage] = useState("");
    const [skippedEmployeesFromDeletion, setSkippedEmployeesFromDeletion] = useState<Employee[]>([]);

    const router = useRouter();


    useEffect(() => {
        const storedToken = localStorage.getItem('accessToken');

        if (!storedToken) {
            router.push('/LoginPage');
            return;
        }
    }, []);

    useEffect(() => {
        const fetchEmployeeData = async () => {
            if (employee?.name == "") {
                try {
                    const response = await fetch(`${GET_EMPLOYEE_BY_ID}?id=${employee?.id}`, {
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
                            throw new Error('Error loading employees');
                        }

                        const data = await response.json();
                        const employeeData = data.employeesData;

                        setName(employeeData.name);
                        setIsActive(employeeData.is_active);
                        setCreatedAt(formatMadridDateTime(employeeData.created_at, 'DD/MM/YYYY HH:mm'));
                        setUpdatedAt(formatMadridDateTime(employeeData.updated_at, 'DD/MM/YYYY HH:mm'));

                        employee.name = employeeData.name;
                        employee.is_active = employeeData.is_active;
                        employee.created_at = employeeData.created_at;
                        employee.updated_at = employeeData.updated_at;

                        setHasChanges(false);
                    }

                } catch (error) {
                    console.error("Error fetching services:", error);
                    setAlertMessage("Error al cargar los servicios");
                    setShowErrorAlert(true);
                }
            }
        };

        fetchEmployeeData();
    }, [employee]);

    useEffect(() => {
        const checkChanges = () => {
            if (!employee) {
                setHasChanges(name !== "" || isActive !== true);
                return;
            }

            const changes = (
                name !== employee.name ||
                isActive !== employee.is_active
            );
            setHasChanges(changes);
        };

        checkChanges();
    }, [name, isActive, employee]);

    const saveEmployee = async () => {
        setIsSaving(true);

        try {
            const response = await fetch(isEmployee ? POST_EDIT_EMPLOYEE : POST_EMPLOYEE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    employeesData: {
                        id: id,
                        name: name,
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
                        4001: 'name',
                    };

                    if (data.code != 4000) {
                        const field = errorCodeToField[data.code];
                        if (field) {
                            fieldErrors[field] = data.error;
                        }
                    }

                    setErrors(fieldErrors);
                    setIsSaving(false);
                    setShowErrorAlert(true);
                    setAlertMessage("Error al guardar el empleado");
                } else {
                    setShowSuccessAlert(true);
                    setAlertMessage("Empleado guardado con éxito");
                    setHasChanges(false);
                    //setIsSaving(false);
                    setErrors({});

                    await onEmployeeUpdated?.();

                    onClose();
                }
            }
        } catch (error) {
            console.error('Error guardando empleado:', error);
            setShowErrorAlert(true);
            setIsSaving(false);
        }
    };

    // Función para eliminar el empleado
    const handleDeleteEmployee = async () => {
        if (!id) return;
        setIsDeleting(true);
        setShowDeleteDialog(false);

        try {
            // Crear array con el ID del empleado a eliminar
            const employeesData = [employee];

            const response = await fetch(POST_DELETE_EMPLOYEES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ employeesData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }

            if (!response.ok) {
                const data = await response.json();

                setShowDeleteDialog(false);

                setSkippedEmployeesFromDeletion(data.skipped || []);

                setIsDeleting(false);
                await onEmployeeUpdated?.();

                return;
            }

            setAlertMessage("Empleado eliminado con éxito");
            setShowSuccessAlert(true);
            setIsDeleting(false);

            if (onEmployeeUpdated) {
                await onEmployeeUpdated();
            }

            onClose();
        } catch (error) {
            console.error('Error eliminando empleado:', error);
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
                            {isEmployee ? "Ficha de empleado" : "Nuevo empleado"}
                        </Typography>
                    </Box>

                    <Box display="flex" gap={1}>
                        {/*<Button
                            variant="outlined"
                            disabled={!isEmployee}
                            onClick={() => }
                            sx={{
                                height: '40px',
                                minWidth: '100px',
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
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            Horarios
                        </Button>*/}

                        <Button
                            variant="outlined"
                            disabled={!isEmployee}
                            onClick={() => {
                                router.push(`/EmployeeAbsencePage?employeeId=${id}`);
                            }}
                            sx={{
                                height: '40px',
                                minWidth: '160px',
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
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            Ausencias/Vacaciones
                        </Button>

                        <Button
                            variant="outlined"
                            disabled={!isEmployee}
                            onClick={() => setShowDeleteDialog(true)}
                            sx={{
                                height: '40px',
                                minWidth: '120px',
                                borderColor: isEmployee ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isEmployee ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isEmployee ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: '14px',
                                '&:hover': {
                                    backgroundColor: isEmployee ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            Eliminar empleado
                        </Button>

                        <Button
                            variant="outlined"
                            onClick={saveEmployee}
                            disabled={isSaving}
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
                            {isEmployee ? "Ficha de empleado" : "Nuevo empleado"}
                        </Typography>
                    </Box>

                    {/* Segunda fila: botones de acción en diseño responsivo */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1,
                            alignItems: 'stretch'
                        }}
                    >
                        {/* Primera línea: Eliminar y Guardar */}
                        <Box
                            sx={{
                                display: 'flex',
                                gap: 1,
                                flexDirection: { xs: 'column', sm: 'row' },
                            }}
                        >
                            <Button
                                variant="outlined"
                                disabled={!isEmployee}
                                onClick={() => setShowDeleteDialog(true)}
                                sx={{
                                    height: { xs: '32px', sm: '36px' },
                                    flex: { xs: 1, sm: 'none' },
                                    minWidth: { sm: '120px' },
                                    borderColor: isEmployee ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                    backgroundColor: isEmployee ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                    textTransform: 'none',
                                    borderRadius: 0,
                                    color: isEmployee ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                    fontSize: { xs: '12px', sm: '14px' },
                                    '&:hover': {
                                        backgroundColor: isEmployee ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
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
                                    'Eliminar empleado'
                                )}
                            </Button>

                            <Button
                                variant="outlined"
                                onClick={saveEmployee}
                                disabled={isSaving}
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

                        {/* Segunda línea: Horarios y Ausencias/Vacaciones */}
                        <Box
                            sx={{
                                display: 'flex',
                                gap: 1,
                                flexDirection: 'row',
                            }}
                        >
                            <Button
                                variant="outlined"
                                disabled={!isEmployee}
                                onClick={() => {/* TODO: Implementar navegación a horarios */ }}
                                sx={{
                                    height: { xs: '32px', sm: '36px' },
                                    flex: 1,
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
                                        backgroundColor: 'transparent',
                                    },
                                }}
                            >
                                Horarios
                            </Button>

                            <Button
                                variant="outlined"
                                disabled={!isEmployee}
                                onClick={() => {
                                    router.push(`/EmployeeAbsencePage?employeeId=${id}`);
                                }}
                                sx={{
                                    height: { xs: '32px', sm: '36px' },
                                    flex: 1,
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
                                        backgroundColor: 'transparent',
                                    },
                                }}
                            >
                                Ausencias/Vacaciones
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
                                    placeholder="Nombre del empleado"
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

                    {/* Segunda fila - Estado */}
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

                    {/* Tercera fila - Información del sistema */}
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
                        ¿Estás seguro de que deseas eliminar este empleado? Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleDeleteEmployee}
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
                open={skippedEmployeesFromDeletion.length > 0}
                onClose={() => setSkippedEmployeesFromDeletion([])}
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
                        No se puede eliminar el empleado debido a que está siendo usado reservas confirmadas.
                    </Typography>
                    {/* Lista de empleados NO eliminados */}
                    {skippedEmployeesFromDeletion.length > 0 && (
                        <>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
                                Empleados no eliminados:
                            </Typography>

                            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                                {skippedEmployeesFromDeletion.map((employee, index) => (
                                    <li key={index}>
                                        <Typography>{employee.name}</Typography>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={() => setSkippedEmployeesFromDeletion([])}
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
