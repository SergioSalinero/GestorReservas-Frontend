// app/EmployeeAbsencePage/EmployeeAbsenceCard.tsx
"use client";
import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    TextField,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    Select,
    MenuItem,
    Snackbar,
    Alert,
    CircularProgress,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { useRouter } from 'next/navigation';
import { EmployeeAbsence, Employee } from '@/app/components/helpers';
import 'dayjs/locale/es';
import utc from 'dayjs/plugin/utc';
import { POST_EMPLOYEE_ABSENCE, POST_EDIT_EMPLOYEE_ABSENCE, POST_DELETE_EMPLOYEE_ABSENCES } from '../utils/config';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { formatMadridDateTime, parseMadridDateTime } from '@/app/utils/datetime';

interface Props {
    absence: EmployeeAbsence | null;
    employees: Employee[];
    onClose: () => void;
    onAbsenceUpdated?: () => Promise<void>;
    storedToken: string;
}

export default function EmployeeAbsenceCard({ absence, employees, onClose, onAbsenceUpdated, storedToken }: Props) {
    const [id, setId] = useState(absence?.id || "");
    const [employeeId, setEmployeeId] = useState(absence?.employee_id || "");
    const [initialDate, setInitialDate] = useState<Dayjs | null>(
        parseMadridDateTime(absence?.initial_datetime)
    );
    const [initialTime, setInitialTime] = useState(
        formatMadridDateTime(absence?.initial_datetime, 'HH:mm')
    );
    const [finalDate, setFinalDate] = useState<Dayjs | null>(
        parseMadridDateTime(absence?.final_datetime)
    );
    const [finalTime, setFinalTime] = useState(
        formatMadridDateTime(absence?.final_datetime, 'HH:mm')
    );
    const [reason, setReason] = useState(absence?.reason || "");
    const [createdAt, setCreatedAt] = useState(formatMadridDateTime(absence?.created_at, 'DD/MM/YYYY HH:mm'));
    const [updatedAt, setUpdatedAt] = useState(formatMadridDateTime(absence?.updated_at, 'DD/MM/YYYY HH:mm'));
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
    const [isAbsence, setIsAbsence] = useState(!!absence?.id);
    const [isSaving, setIsSaving] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const router = useRouter();
    dayjs.extend(utc);

    useEffect(() => {
        const checkChanges = () => {
            if (!absence) {
                const changes = employeeId !== "" || initialDate !== null || initialTime !== '' || finalDate !== null || finalTime !== '' || reason !== "";
                setHasChanges(changes);
                return;
            }

            const originalInitialDate = formatMadridDateTime(absence.initial_datetime, 'YYYY-MM-DD') || null;
            const originalInitialTime = formatMadridDateTime(absence.initial_datetime, 'HH:mm');
            const originalFinalDate = formatMadridDateTime(absence.final_datetime, 'YYYY-MM-DD') || null;
            const originalFinalTime = formatMadridDateTime(absence.final_datetime, 'HH:mm');

            const changes = (
                employeeId !== absence.employee_id ||
                reason !== absence.reason ||
                (initialDate?.format('YYYY-MM-DD') !== originalInitialDate) ||
                initialTime !== originalInitialTime ||
                (finalDate?.format('YYYY-MM-DD') !== originalFinalDate) ||
                finalTime !== originalFinalTime
            );
            setHasChanges(changes);
        };

        checkChanges();
    }, [employeeId, initialDate, initialTime, finalDate, finalTime, reason, absence]);

    const validateAbsence = () => {
        const newErrors: { [key: string]: string } = {};

        if (!employeeId) {
            newErrors.employeeId = "Debes seleccionar un empleado";
        }

        if (!initialDate) {
            newErrors.initialDate = "Debes seleccionar una fecha de inicio";
        }

        if (!initialTime) {
            newErrors.initialTime = "Debes seleccionar una hora de inicio";
        }

        if (!finalDate) {
            newErrors.finalDate = "Debes seleccionar una fecha de fin";
        }

        if (!finalTime) {
            newErrors.finalTime = "Debes seleccionar una hora de fin";
        }

        if (initialDate && initialTime && finalDate && finalTime) {
            const initialDateTime = dayjs(`${initialDate.format('YYYY-MM-DD')} ${initialTime}:00`);
            const finalDateTime = dayjs(`${finalDate.format('YYYY-MM-DD')} ${finalTime}:00`);

            if (finalDateTime.isBefore(initialDateTime) || finalDateTime.isSame(initialDateTime)) {
                newErrors.finalDate = "La fecha/hora de fin debe ser posterior a la de inicio";
            }
        }

        if (!reason.trim()) {
            newErrors.reason = "Debes especificar un motivo";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const saveAbsence = async () => {
        if (!validateAbsence()) {
            setAlertMessage("Por favor, corrige los errores antes de guardar");
            setShowErrorAlert(true);
            return;
        }

        setIsSaving(true);

        try {
            const endpoint = isAbsence
                ? POST_EDIT_EMPLOYEE_ABSENCE
                : POST_EMPLOYEE_ABSENCE;

            const initialDateTime = initialDate && initialTime
                ? `${initialDate.format('YYYY-MM-DD')} ${initialTime}:00`
                : null;
            const finalDateTime = finalDate && finalTime
                ? `${finalDate.format('YYYY-MM-DD')} ${finalTime}:00`
                : null;

            const employeeAbsenceData = {
                id: id,
                employee_id: employeeId,
                initial_datetime: initialDateTime,
                final_datetime: finalDateTime,
                reason: reason,
            };

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ employeeAbsenceData }),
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
                        5001: 'initialDate',
                    };

                    if (data.code === 5001) {
                        const newErrors: { [key: string]: string } = {};

                        newErrors.initialDate = data.error;
                        newErrors.finalDate = data.error;
                        newErrors.initialTime = data.error;
                        newErrors.finalTime = data.error;

                        setErrors(newErrors);
                    }

                    if (data.code != 5000) {
                        const field = errorCodeToField[data.code];
                        if (field) {
                            fieldErrors[field] = data.error;
                        }
                    }

                    setIsSaving(false);

                    setAlertMessage("Error al guardar la ausencia");
                    setShowErrorAlert(true);
                } else {
                    setAlertMessage("Ausencia guardada con éxito");
                    setShowSuccessAlert(true);
                    setHasChanges(false);
                    //setIsSaving(false);

                    await onAbsenceUpdated?.();

                    onClose();
                }
            }
        } catch (error) {
            console.error('Error guardando ausencia:', error);
            setAlertMessage("Error al guardar la ausencia");
            setShowErrorAlert(true);
            setIsSaving(false);
        }
    };

    const handleDeleteAbsence = async () => {
        if (!id) return;
        setIsDeleting(true);
        setShowDeleteDialog(false);

        try {
            const employeeAbsencesData = [{ id }];

            const response = await fetch(POST_DELETE_EMPLOYEE_ABSENCES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ employeeAbsencesData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }

            if (!response.ok) {
                throw new Error('Error al eliminar ausencia');
            }

            setShowSuccessAlert(true);
            setAlertMessage("Ausencia eliminada con éxito");

            if (onAbsenceUpdated) {
                await onAbsenceUpdated();
            }

            setIsDeleting(false);
            onClose();
        } catch (error) {
            console.error('Error eliminando ausencia:', error);
            setAlertMessage("Error al eliminar la ausencia");
            setShowErrorAlert(true);
            setIsDeleting(false);
        }
    };

    const handleClose = () => {
        if (hasChanges) {
            setShowConfirmCloseDialog(true);
        } else {
            onClose();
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
                            onClick={handleClose}
                            sx={{
                                height: '40px',
                                width: '40px',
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
                            variant="h5"
                            sx={{
                                fontSize: { md: '35px', lg: '35px', xs: '35px' },
                                fontFamily: 'Calibri, sans-serif',
                                fontWeight: 'light',
                            }}
                        >
                            {isAbsence ? 'Editar ausencia' : 'Nueva ausencia'}
                        </Typography>
                    </Box>

                    <Box display="flex" gap={1}>
                        <Button
                            variant="outlined"
                            onClick={() => setShowDeleteDialog(true)}
                            disabled={isDeleting || !isAbsence}
                            sx={{
                                height: '40px',
                                minWidth: '120px',
                                borderColor: isAbsence ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isAbsence ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isAbsence ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: '14px',
                                '&:hover': {
                                    backgroundColor: isAbsence ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            {isDeleting ? <CircularProgress size={20} /> : 'Eliminar ausencia'}
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={saveAbsence}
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

                <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                    <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="flex-start"
                        gap={2}
                        sx={{ mb: { xs: 1, sm: 1 } }}
                    >
                        <Button
                            variant="outlined"
                            onClick={handleClose}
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
                            {isAbsence ? 'Editar ausencia' : 'Nueva ausencia'}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1,
                            alignItems: 'stretch'
                        }}
                    >
                        <Button
                            variant="outlined"
                            onClick={() => setShowDeleteDialog(true)}
                            disabled={isDeleting}
                            sx={{
                                height: { xs: '32px', sm: '36px' },
                                flex: { xs: 1, sm: 'none' },
                                minWidth: { sm: '120px' },
                                borderColor: isAbsence ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isAbsence ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isAbsence ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: { xs: '12px', sm: '14px' },
                                '&:hover': {
                                    backgroundColor: isAbsence ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            {isDeleting ? <CircularProgress size={20} /> : 'Eliminar ausencia'}
                        </Button>

                        <Button
                            variant="outlined"
                            onClick={saveAbsence}
                            disabled={isSaving || !hasChanges}
                            sx={{
                                height: { xs: '32px', sm: '36px' },
                                width: '100%',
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
                            {isSaving ? <CircularProgress size={20} /> : 'Guardar'}
                        </Button>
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
                    {/* Primera fila: ID y Creado */}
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
                                value={id}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    backgroundColor: '#e9e9e9ff',
                                    '& .MuiOutlinedInput-root': {
                                        height: { xs: '25px', sm: '25px', md: '25px' },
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
                                Empleado:
                            </Typography>
                            <Box
                                sx={{
                                    display: { xs: 'none', md: 'block' },
                                    flex: 1,
                                    borderBottom: '3.5px dotted #ddddddff',
                                    marginX: 0.3,
                                }}
                            />
                            <FormControl
                                error={!!errors.employeeId}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                }}
                            >
                                <Select
                                    value={employeeId}
                                    onChange={(e) => setEmployeeId(e.target.value)}
                                    displayEmpty
                                    sx={{
                                        height: '35px',
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderWidth: '1px',
                                            borderRadius: 0,
                                            borderColor: 'black',
                                        },
                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                            borderWidth: '2px',
                                            borderColor: 'black',
                                        },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderWidth: '2px',
                                            borderColor: 'black',
                                        },
                                    }}
                                >
                                    <MenuItem value="" disabled>
                                        <em>Selecciona un empleado</em>
                                    </MenuItem>
                                    {employees
                                        .filter(e => e.is_active)
                                        .map((employee) => (
                                            <MenuItem key={employee.id} value={employee.id}>
                                                {employee.name}
                                            </MenuItem>
                                        ))}
                                </Select>
                                {errors.employeeId && (
                                    <Typography color="error" variant="caption" sx={{ mt: 0.5, fontSize: '11px' }}>
                                        {errors.employeeId}
                                    </Typography>
                                )}
                            </FormControl>
                        </Box>
                    </Box>

                    {/* Segunda fila: Fecha inicio y Hora inicio */}
                    <Box
                        display="flex"
                        gap={{ xs: 1.5, sm: 2, md: 3 }}
                        flexDirection={{ xs: 'column', md: 'row' }}
                        width="100%"
                        maxWidth="800px"
                        justifyContent="center"
                    >
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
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
                                        minWidth: { md: 'auto' },
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    Fecha inicio:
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
                                        onChange={(newValue) => setInitialDate(newValue)}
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
                                    minWidth: { md: 'auto' },
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Hora inicio:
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
                                type="time"
                                value={initialTime}
                                onChange={(e) => setInitialTime(e.target.value)}
                                error={!!errors.initialTime}
                                helperText={errors.initialTime}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    '& .MuiOutlinedInput-root': {
                                        height: { xs: '25px', sm: '25px', md: '25px' },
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
                            />
                        </Box>
                    </Box>

                    {/* Cuarta fila: Fecha fin y Hora fin */}
                    <Box
                        display="flex"
                        gap={{ xs: 1.5, sm: 2, md: 3 }}
                        flexDirection={{ xs: 'column', md: 'row' }}
                        width="100%"
                        maxWidth="800px"
                        justifyContent="center"
                    >
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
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
                                        minWidth: { md: 'auto' },
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    Fecha fin:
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
                                        value={finalDate}
                                        onChange={(newValue) => setFinalDate(newValue)}
                                        format="DD/MM/YYYY"
                                        sx={{
                                            width: { xs: '100%', md: '200px' },
                                        }}
                                        slotProps={{
                                            textField: {
                                                size: "small",
                                                variant: "outlined",
                                                error: !!errors.finalDate,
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
                                                            borderColor: errors.finalDate ? '#d32f2f' : 'black'
                                                        },
                                                        '&:hover fieldset': {
                                                            borderWidth: '2px',
                                                            borderColor: errors.finalDate ? '#d32f2f' : 'black',
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderWidth: '2px',
                                                            borderColor: errors.finalDate ? '#d32f2f' : 'black',
                                                        },
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                    {errors.finalDate && (
                                        <Typography
                                            variant="caption"
                                            sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                        >
                                            {errors.finalDate}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                        </LocalizationProvider>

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
                                    minWidth: { md: 'auto' },
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Hora fin:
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
                                type="time"
                                value={finalTime}
                                onChange={(e) => setFinalTime(e.target.value)}
                                error={!!errors.finalTime}
                                helperText={errors.finalTime}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    '& .MuiOutlinedInput-root': {
                                        height: { xs: '25px', sm: '25px', md: '25px' },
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
                            />
                        </Box>
                    </Box>

                    {/* Quinta fila: Motivo (ancho completo) */}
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
                            alignItems={{ xs: 'flex-start', md: 'flex-start' }}
                            gap={{ xs: 0.5, md: 1 }}
                            width={{ xs: '100%', md: '100%' }}
                        >
                            <Typography
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' },
                                    pt: { md: 1 }
                                }}
                            >
                                Motivo:
                            </Typography>
                            <Box
                                sx={{
                                    display: { xs: 'none', md: 'block' },
                                    flex: 1,
                                    borderBottom: '3.5px dotted #ddddddff',
                                    marginX: 0.3,
                                    mt: 1.5
                                }}
                            />
                            <TextField
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Especifica el motivo de la ausencia"
                                multiline
                                rows={3}
                                error={!!errors.reason}
                                helperText={errors.reason}
                                sx={{
                                    width: { xs: '100%', md: '616px' },
                                    '& .MuiOutlinedInput-root': {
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
                            />
                        </Box>
                    </Box>

                    {/* Sexta fila: Actualizado (solo si es edición) */}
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
                                    minWidth: { md: 'auto' },
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Creado el:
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
                                        height: { xs: '25px', sm: '25px', md: '25px' },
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
                                    minWidth: { md: 'auto' },
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Actualizado el:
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
                                        height: { xs: '25px', sm: '25px', md: '25px' },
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
                        ¿Estás seguro de que quieres eliminar esta ausencia? Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleDeleteAbsence}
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
                    Ausencia guardada correctamente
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
