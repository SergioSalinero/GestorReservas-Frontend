"use client";

import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    TextField,
    Button,
    Box,
    Typography,
    MenuItem,
    DialogActions,
    DialogTitle,
    Snackbar,
    Alert
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { ArrowBack } from '@mui/icons-material';
import { Schedules } from '@/app/components/helpers';
import { POST_SHCHEULE } from '@/app/utils/config';
import dayjs, { Dayjs } from "dayjs";
import 'dayjs/locale/es';
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { formatMadridDateTime } from "@/app/utils/datetime";

interface Props {
    storedToken: string | null;
    open: boolean;
    onClose: () => void;
    onSave: (schedule: Schedules) => void;
    schedule?: Schedules | null;
    onRefreshSchedules?: () => void;
}

const daysOptions = [
    { value: 'monday', label: 'Lunes' },
    { value: 'tuesday', label: 'Martes' },
    { value: 'wednesday', label: 'Miércoles' },
    { value: 'thursday', label: 'Jueves' },
    { value: 'friday', label: 'Viernes' },
    { value: 'saturday', label: 'Sábado' },
    { value: 'sunday', label: 'Domingo' }
];

export default function SchedulesCard({
    storedToken,
    open,
    onClose,
    onSave,
    schedule: editingSchedule,
    onRefreshSchedules
}: Props) {
    const [schedule, setSchedule] = useState<Schedules>({
        id: Date.now(),
        day: 'monday',
        morning_opening_time: '',
        morning_closing_time: '',
        afternoon_opening_time: '',
        afternoon_closing_time: '',
        is_closed: false,
        updated_at: ''
    });
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);;
    const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    dayjs.extend(isSameOrBefore);
    const router = useRouter();

    useEffect(() => {
        setErrors({});
    }, []);

    useEffect(() => {
        if (editingSchedule) {
            setSchedule({ ...editingSchedule });
        } else {
            setSchedule({
                id: Date.now(), // Temporal, se reemplazará en el componente padre
                day: 'monday',
                morning_opening_time: '',
                morning_closing_time: '',
                afternoon_opening_time: '',
                afternoon_closing_time: '',
                is_closed: false,
                updated_at: ''
            });
        }
        setErrorMessage(null);
    }, [editingSchedule, open]);

    const handleScheduleChange = (field: keyof Schedules, value: string | number | boolean) => {
        setSchedule(prev => {
            const updated = { ...prev, [field]: value };

            // Si se marca como cerrado, limpiar todos los horarios
            if (field === 'is_closed' && value === true) {
                return {
                    ...updated,
                    morning_opening_time: '',
                    morning_closing_time: '',
                    afternoon_opening_time: '',
                    afternoon_closing_time: ''
                };
            }

            return updated;
        });
    };

    const handleCancel = () => {
        setErrorMessage(null);
        onClose();
    };

    const handleSave = async () => {
        // Validar el horario individual
        const mo = schedule.morning_opening_time;
        const mc = schedule.morning_closing_time;
        const ao = schedule.afternoon_opening_time;
        const ac = schedule.afternoon_closing_time;

        setErrors({});

        const newErrors: { [key: string]: string } = {};

        if (mc && !mo) {
            newErrors.morning_opening_time = "No puedes establecer un cierre por la mañana sin apertura.";
            setErrors(newErrors);
            return;
        }
        if (!mc && mo) {
            newErrors.morning_closing_time = "No puedes establecer una apertura por la mañana sin cierre.";
            setErrors(newErrors);
            return;
        }
        if (ac && !ao) {
            newErrors.afternoon_opening_time = "No puedes establecer un cierre por la tarde sin apertura.";
            setErrors(newErrors);
            return;
        }
        if (!ac && ao) {
            newErrors.afternoon_closing_time = "No puedes establecer una apertura por la tarde sin cierre.";
            setErrors(newErrors);
            return;
        }
        if (mo && mc && mo >= mc) {
            newErrors.morning_closing_time = "El cierre por la mañana debe ser posterior a la apertura.";
            setErrors(newErrors);
            return;
        }
        if (ao && ac && ao >= ac) {
            newErrors.afternoon_closing_time = "El cierre por la tarde debe ser posterior a la apertura.";
            setErrors(newErrors);
            return;
        }

        if (ao && mc && mc >= ao) {
            newErrors.afternoon_opening_time = "La apertura por la tarde debe ser posterior al cierre por la mañana.";
            setErrors(newErrors);
            return;
        }

        // Validar que al menos haya un horario definido si no está cerrado
        if (!schedule.is_closed) {
            if (!mo && !mc && !ao && !ac) {
                setErrorMessage("Debe establecer al menos un horario de apertura y cierre.");
                return;
            }
        }

        setErrorMessage(null);

        try {

            const response = await fetch(POST_SHCHEULE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    scheduleData: {
                        id: schedule.id,
                        morning_opening_time: schedule.morning_opening_time,
                        morning_closing_time: schedule.morning_closing_time,
                        afternoon_opening_time: schedule.afternoon_opening_time,
                        afternoon_closing_time: schedule.afternoon_closing_time,
                        day: schedule.day,
                        is_closed: schedule.is_closed ? 1 : 0,
                    }
                })
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    setErrorMessage(response.statusText || 'Error al guardar el horario laboral.');
                } else {
                    setAlertMessage("Horario laboral guardado con éxito.");
                    setShowSuccessAlert(true);
                    setHasChanges(false);
                    setErrors({});

                    await onRefreshSchedules?.();

                    onClose();
                }
            }
        } catch (error) {
            console.error('Error en guardado:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleCancel}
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
                flex: 1
            }}>
                <Box
                    sx={{
                        backgroundColor: 'white',
                        width: '100%',
                        boxSizing: 'border-box',
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                        overflow: 'hidden',
                    }}
                >
                    {/* Header */}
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
                                    }}
                                >
                                    {editingSchedule ? 'Editar Horario Laboral' : 'Horario Laboral'}
                                </Typography>
                            </Box>
                            <Button
                                variant="outlined"
                                onClick={handleSave}
                                sx={{
                                    borderColor: '#333333',
                                    color: '#333333',
                                    borderRadius: 0,
                                    textTransform: 'none',
                                    '&:hover': {
                                        borderColor: '#333333',
                                        backgroundColor: '#f5f5f5',
                                    }
                                }}
                            >
                                Guardar
                            </Button>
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
                                    onClick={handleCancel}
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
                                    Editar horario laboral
                                </Typography>
                            </Box>

                            {/* Segunda fila: botones de acción en diseño responsivo */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'row', sm: 'row' },
                                    gap: { xs: 1, sm: 1 },
                                    alignItems: 'stretch',
                                    p: 1
                                }}
                            >
                                <Box
                                    sx={{
                                        display: 'flex',
                                        gap: 1,
                                        flex: { xs: 1, sm: 'none' }
                                    }}
                                >
                                    <Button
                                        variant="outlined"
                                        onClick={handleSave}
                                        disabled={isSaving}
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
                                        {isSaving ? 'Guardando...' : 'Guardar'}
                                    </Button>
                                </Box>
                            </Box>
                        </Box>
                    </Box>

                    {/* Content */}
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
                            {/* Día y Estado */}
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: '#999',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Día
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: { xs: 'none', md: 'block' },
                                            flex: 1,
                                            borderBottom: '3.5px dotted #eee',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <TextField
                                        select
                                        value={schedule.day || ''}
                                        variant="outlined"
                                        disabled={true}
                                        sx={{
                                            width: { xs: '100%', md: '200px' },
                                            backgroundColor: '#f5f5f5',
                                            '& .MuiOutlinedInput-root': {
                                                height: { xs: '25px', sm: '25px', md: '25px' },
                                                borderRadius: 0,
                                                fontSize: { xs: '14px', sm: '16px' },
                                                '& fieldset': {
                                                    borderWidth: '1px',
                                                    borderColor: '#ccc',
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: '#ccc',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#ccc'
                                                },
                                            }
                                        }}
                                    >
                                        {daysOptions.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </TextField>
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: '#333333',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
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
                                    <TextField
                                        select
                                        value={schedule.is_closed ? 1 : 0}
                                        onChange={(e) => {
                                            setHasChanges(true);
                                            handleScheduleChange('is_closed', Number(e.target.value) === 1)
                                        }
                                        }
                                        variant="outlined"
                                        sx={{
                                            width: { xs: '100%', md: '200px' },
                                            '& .MuiOutlinedInput-root': {
                                                height: { xs: '25px', sm: '25px', md: '25px' },
                                                borderRadius: 0,
                                                fontSize: { xs: '14px', sm: '16px' },
                                                '& fieldset': {
                                                    borderWidth: '1px',
                                                    borderColor: '#000000',
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: '#000000',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#000000'
                                                },
                                            }
                                        }}
                                    >
                                        <MenuItem value={0}>Abierto</MenuItem>
                                        <MenuItem value={1}>Cerrado</MenuItem>
                                    </TextField>
                                </Box>
                            </Box>

                            {/* Horarios de mañana */}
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: schedule.is_closed ? '#ccc' : '#333333',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Apertura mañana
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: { xs: 'none', md: 'block' },
                                            flex: 1,
                                            borderBottom: schedule.is_closed ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={schedule.morning_opening_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('morning_opening_time', e.target.value)
                                            }}
                                            variant="outlined"
                                            disabled={schedule.is_closed}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: schedule.is_closed ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.morning_opening_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.morning_opening_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.morning_opening_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000')
                                                    },
                                                }
                                            }}
                                        />
                                        {errors.morning_opening_time && (
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                            >
                                                {errors.morning_opening_time}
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: schedule.is_closed ? '#ccc' : '#333333',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Cierre mañana
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: { xs: 'none', md: 'block' },
                                            flex: 1,
                                            borderBottom: schedule.is_closed ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={schedule.morning_closing_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('morning_closing_time', e.target.value)
                                            }}
                                            variant="outlined"
                                            disabled={schedule.is_closed}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: schedule.is_closed ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.morning_closing_time ? '#d32f2f' : '#000000',
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.morning_closing_time ? '#d32f2f' : '#000000',
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.morning_closing_time ? '#d32f2f' : '#000000'
                                                    },
                                                }
                                            }}
                                        />
                                        {errors.morning_closing_time && (
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                            >
                                                {errors.morning_closing_time}
                                            </Typography>
                                        )}
                                    </Box>
                                </Box>
                            </Box>

                            {/* Horarios de tarde */}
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: schedule.is_closed ? '#ccc' : '#333333',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Apertura tarde
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: { xs: 'none', md: 'block' },
                                            flex: 1,
                                            borderBottom: schedule.is_closed ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={schedule.afternoon_opening_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('afternoon_opening_time', e.target.value)
                                            }}
                                            variant="outlined"
                                            disabled={schedule.is_closed}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: schedule.is_closed ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.afternoon_opening_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.afternoon_opening_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.afternoon_opening_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000')
                                                    },
                                                }
                                            }}
                                        />
                                        {errors.afternoon_opening_time && (
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                            >
                                                {errors.afternoon_opening_time}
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: schedule.is_closed ? '#ccc' : '#333333',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Cierre tarde
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: { xs: 'none', md: 'block' },
                                            flex: 1,
                                            borderBottom: schedule.is_closed ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={schedule.afternoon_closing_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('afternoon_closing_time', e.target.value)
                                            }}
                                            variant="outlined"
                                            disabled={schedule.is_closed}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: schedule.is_closed ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.afternoon_closing_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.afternoon_closing_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.afternoon_closing_time ? '#d32f2f' : (schedule.is_closed ? '#ccc' : '#000000')
                                                    },
                                                }
                                            }}
                                        />
                                        {errors.afternoon_closing_time && (
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                            >
                                                {errors.afternoon_closing_time}
                                            </Typography>
                                        )}
                                    </Box>
                                </Box>
                            </Box>

                            {/* Última actualización */}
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
                                            fontSize: { xs: '14px', sm: '16px' },
                                            color: '#999',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Fecha de modificación
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: { xs: 'none', md: 'block' },
                                            flex: 1,
                                            borderBottom: '3.5px dotted #eee',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <TextField
                                        value={formatMadridDateTime(schedule?.updated_at, 'DD/MM/YYYY HH:mm')}
                                        variant="outlined"
                                        disabled={true}
                                        sx={{
                                            width: { xs: '100%', md: '200px' },
                                            backgroundColor: '#f5f5f5',
                                            '& .MuiOutlinedInput-root': {
                                                height: { xs: '25px', sm: '25px', md: '25px' },
                                                borderRadius: 0,
                                                fontSize: { xs: '14px', sm: '16px' },
                                                '& fieldset': {
                                                    borderWidth: '1px',
                                                    borderColor: '#ccc',
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: '#ccc',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#ccc'
                                                },
                                            }
                                        }}
                                    >
                                    </TextField>
                                </Box>
                            </Box>

                            {errorMessage && (
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    width="100%"
                                    maxWidth="800px"
                                >
                                    <Typography
                                        variant="body2"
                                        color="error"
                                        sx={{ textAlign: 'center', fontWeight: 500 }}
                                    >
                                        {errorMessage}
                                    </Typography>
                                </Box>
                            )}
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
            </DialogContent>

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
        </Dialog >
    );
}
