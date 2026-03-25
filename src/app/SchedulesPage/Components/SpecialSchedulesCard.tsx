import React, { useState, useEffect } from "react";
import {
    Typography,
    TextField,
    Button,
    Dialog,
    DialogContent,
    MenuItem,
    Box,
    DialogActions,
    DialogTitle,
    Snackbar,
    Alert
} from "@mui/material";
import { useRouter } from 'next/navigation';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { SpecialSchedules } from "@/app/components/helpers";
import { POST_SPECIAL_SCHEDULE, POST_SPECIAL_SCHEDULES, POST_DELETE_SPECIAL_SCHEDULE } from "@/app/utils/config";
import dayjs from 'dayjs';
import 'dayjs/locale/es';


interface Props {
    storedToken: string | null;
    open: boolean;
    onClose: () => void;
    onSave: (schedule: SpecialSchedules) => void;
    specialSchedules: SpecialSchedules | null;
    isEditing?: boolean;
    existingDates?: string[];
    onRefreshSchedules?: () => Promise<void>;
}

export default function SpecialSchedulesCard({
    storedToken,
    open,
    onClose,
    specialSchedules: editingSchedule,
    isEditing = false,
    onRefreshSchedules
}: Props) {
    const [specialSchedule, setSpecialSchedule] = useState<SpecialSchedules>({
        id: Date.now(),
        date: dayjs().format('YYYY-MM-DD'),
        morning_opening_time: null,
        morning_closing_time: null,
        afternoon_opening_time: null,
        afternoon_closing_time: null,
        is_closed: false,
        reason: '',
        updated_at: ''
    });
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    dayjs.locale('es');

    const router = useRouter();

    useEffect(() => {
        setErrors({});
    }, []);

    useEffect(() => {
        if (editingSchedule) {
            setSpecialSchedule({ ...editingSchedule });
        } else {
            setSpecialSchedule({
                id: Date.now(), // Temporal, se reemplazará en el componente padre
                date: dayjs().format('YYYY-MM-DD'),
                morning_opening_time: null,
                morning_closing_time: null,
                afternoon_opening_time: null,
                afternoon_closing_time: null,
                is_closed: false,
                reason: '',
                updated_at: ''
            });
        }
        setErrorMessage(null);
    }, [editingSchedule, open]);

    const handleScheduleChange = (field: keyof SpecialSchedules, value: string | number | null) => {
        setSpecialSchedule(prev => {
            const updated = { ...prev, [field]: value };

            // Si se marca como cerrado, limpiar todos los horarios
            if (field === 'is_closed' && value === 1) {
                return {
                    ...updated,
                    morning_opening_time: null,
                    morning_closing_time: null,
                    afternoon_opening_time: null,
                    afternoon_closing_time: null
                };
            }

            return updated;
        });
    };

    const handleCancel = () => {
        setErrorMessage(null);
        onClose();
    };

    const handleDeleteSchedule = async () => {
        if (!specialSchedule?.id) return;

        try {
            const response = await fetch(POST_DELETE_SPECIAL_SCHEDULE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ specialSchedulesData: [{ id: specialSchedule.id }] }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    setShowDeleteDialog(false);
                    return;
                }

                setAlertMessage("Horario especial eliminado con éxito");
                setShowSuccessAlert(true);

                if (onRefreshSchedules) {
                    await onRefreshSchedules?.();
                }

                setShowDeleteDialog(false);

                onClose();
            }
        } catch (error) {
            setShowDeleteDialog(false);
        }
    }

    const handleSave = async () => {
        // Validar el horario individual
        const mo = specialSchedule.morning_opening_time;
        const mc = specialSchedule.morning_closing_time;
        const ao = specialSchedule.afternoon_opening_time;
        const ac = specialSchedule.afternoon_closing_time;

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

        if (mc && ao && mc >= ao) {
            newErrors.afternoon_opening_time = "La apertura por la tarde debe ser posterior al cierre por la mañana.";
            setErrors(newErrors);
            return;
        }

        // Validar que al menos haya un horario definido si no está cerrado
        if (!specialSchedule.is_closed) {
            if (!mo && !mc && !ao && !ac) {
                setErrorMessage("Debe establecer al menos un horario de apertura y cierre.");
                return;
            }
        }

        setErrorMessage(null);

        try {

            const edditingSpecialScheduleData = {
                id: specialSchedule.id,
                morning_opening_time: specialSchedule.morning_opening_time,
                morning_closing_time: specialSchedule.morning_closing_time,
                afternoon_opening_time: specialSchedule.afternoon_opening_time,
                afternoon_closing_time: specialSchedule.afternoon_closing_time,
                date: dayjs(specialSchedule.date).format('YYYY-MM-DD'),
                is_closed: specialSchedule.is_closed ? 1 : 0,
                reason: specialSchedule.reason || '-',
            }

            const addingSpecialScheduleData = [{
                morning_opening_time: specialSchedule.morning_opening_time,
                morning_closing_time: specialSchedule.morning_closing_time,
                afternoon_opening_time: specialSchedule.afternoon_opening_time,
                afternoon_closing_time: specialSchedule.afternoon_closing_time,
                date: dayjs(specialSchedule.date).format('YYYY-MM-DD'),
                is_closed: specialSchedule.is_closed ? 1 : 0,
                reason: specialSchedule.reason || '-',
            }];

            const specialSchedulesData = isEditing
                ? edditingSpecialScheduleData
                : addingSpecialScheduleData;

            const response = await fetch(isEditing ? POST_SPECIAL_SCHEDULE : POST_SPECIAL_SCHEDULES, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    specialSchedulesData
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
                        7001: 'date',
                    };

                    if (data.code != 7000) {
                        const field = errorCodeToField[data.code];
                        if (field) {
                            fieldErrors[field] = data.error;
                        }
                    }

                    setErrors(fieldErrors);

                    setIsSaving(false);

                    setAlertMessage("Error al guardar la ausencia");
                    setShowErrorAlert(true);
                } else {
                    setAlertMessage("Horario especial guardado con éxito");
                    setShowSuccessAlert(true);

                    setHasChanges(false);
                    setIsSaving(false);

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
                                    }}
                                >
                                    {isEditing ? 'Editar horario especial' : 'Agregar horario especial'}
                                </Typography>
                            </Box>
                            <Box display="flex" gap={1}>
                                <Button
                                    variant="outlined"
                                    disabled={!isEditing}
                                    onClick={() => setShowDeleteDialog(true)}
                                    sx={{
                                        height: '40px',
                                        minWidth: '120px',
                                        borderColor: isEditing ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                        backgroundColor: isEditing ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                        textTransform: 'none',
                                        borderRadius: 0,
                                        color: isEditing ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                        fontSize: '14px',
                                        '&:hover': {
                                            backgroundColor: isEditing ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                        },
                                        '&:disabled': {
                                            color: 'rgba(0, 0, 0, 0.26)',
                                            backgroundColor: 'transparent',
                                        },
                                    }}
                                >
                                    Eliminar
                                </Button>
                                <Button
                                    variant="outlined"
                                    onClick={handleSave}
                                    disabled={isSaving}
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
                                    {isSaving ? 'Guardando...' : 'Guardar'}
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
                                    Editar horario especial
                                </Typography>
                            </Box>

                            {/* Segunda fila: botones de acción en diseño responsivo */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'row', sm: 'row' },
                                    gap: { xs: 1, sm: 1 },
                                    alignItems: 'stretch'
                                }}
                            >
                                <Button
                                    variant="outlined"
                                    disabled={!isEditing}
                                    onClick={() => setShowDeleteDialog(true)}
                                    sx={{
                                        height: { xs: '32px', sm: '36px' },
                                        flex: { xs: 1, sm: 'none' },
                                        minWidth: { sm: '120px' },
                                        borderColor: isEditing ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                        backgroundColor: isEditing ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                        textTransform: 'none',
                                        borderRadius: 0,
                                        color: isEditing ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                        fontSize: { xs: '12px', sm: '14px' },
                                        '&:hover': {
                                            backgroundColor: isEditing ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                        },
                                        '&:disabled': {
                                            color: 'rgba(0, 0, 0, 0.26)',
                                            backgroundColor: 'transparent',
                                        },
                                    }}
                                >
                                    Eliminar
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
                            {/* Fecha */}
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
                                            color: '#333333',
                                            minWidth: { md: '120px' },
                                            textAlign: { xs: 'left', md: 'right' }
                                        }}
                                    >
                                        Fecha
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
                                            type="date"
                                            value={dayjs(specialSchedule.date).format('YYYY-MM-DD') || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('date', e.target.value)
                                            }}
                                            variant="outlined"
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.date ? '#d32f2f' : '#000000',
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.date ? '#d32f2f' : '#000000',
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.date ? '#d32f2f' : '#000000',
                                                    },
                                                }
                                            }}
                                        />
                                        {errors.date && (
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                            >
                                                {errors.date}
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
                                        value={specialSchedule.is_closed ? 1 : 0}
                                        onChange={(e) => {
                                            setHasChanges(true);
                                            handleScheduleChange('is_closed', Number(e.target.value))
                                        }}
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
                                            color: specialSchedule.is_closed === true ? '#ccc' : '#333333',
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
                                            borderBottom: specialSchedule.is_closed === true ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={specialSchedule.morning_opening_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('morning_opening_time', e.target.value || null)
                                            }}
                                            variant="outlined"
                                            disabled={specialSchedule.is_closed === true}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: specialSchedule.is_closed === true ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.morning_opening_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.morning_opening_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.morning_opening_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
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
                                            color: specialSchedule.is_closed === true ? '#ccc' : '#333333',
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
                                            borderBottom: specialSchedule.is_closed === true ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={specialSchedule.morning_closing_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('morning_closing_time', e.target.value || null)
                                            }}
                                            variant="outlined"
                                            disabled={specialSchedule.is_closed === true}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: specialSchedule.is_closed === true ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.morning_closing_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.morning_closing_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.morning_closing_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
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
                                            color: specialSchedule.is_closed === true ? '#ccc' : '#333333',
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
                                            borderBottom: specialSchedule.is_closed === true ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={specialSchedule.afternoon_opening_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('afternoon_opening_time', e.target.value || null)
                                            }}
                                            variant="outlined"
                                            disabled={specialSchedule.is_closed === true}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: specialSchedule.is_closed === true ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.afternoon_opening_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.afternoon_opening_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.afternoon_opening_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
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
                                            color: specialSchedule.is_closed === true ? '#ccc' : '#333333',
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
                                            borderBottom: specialSchedule.is_closed === true ? '3.5px dotted #eee' : '3.5px dotted #ddddddff',
                                            marginX: 0.3,
                                        }}
                                    />
                                    <Box sx={{ width: { xs: '100%', md: 'auto' } }}>
                                        <TextField
                                            type="time"
                                            value={specialSchedule.afternoon_closing_time || ''}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                handleScheduleChange('afternoon_closing_time', e.target.value || null)
                                            }}
                                            variant="outlined"
                                            disabled={specialSchedule.is_closed === true}
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                width: { xs: '100%', md: '200px' },
                                                backgroundColor: specialSchedule.is_closed === true ? '#f5f5f5' : 'transparent',
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '25px', sm: '25px', md: '25px' },
                                                    borderRadius: 0,
                                                    fontSize: { xs: '14px', sm: '16px' },
                                                    '& fieldset': {
                                                        borderWidth: '1px',
                                                        borderColor: errors.afternoon_closing_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: errors.afternoon_closing_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: errors.afternoon_closing_time ? '#d32f2f' : (specialSchedule.is_closed === true ? '#ccc' : '#000000'),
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
                            {/* Motivo (ancho completo) */}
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
                                        value={specialSchedule.reason || ''}
                                        onChange={(e) => {
                                            setHasChanges(true);
                                            handleScheduleChange('reason', e.target.value || null)
                                        }}
                                        placeholder="Especifica el motivo de la ausencia"
                                        multiline
                                        rows={3}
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

                            {errorMessage && (
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    width="100%"
                                    maxWidth="800px"
                                >
                                    <Typography variant="body2" color="error" sx={{ textAlign: 'center' }}>
                                        {errorMessage}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Box>

                {/* Diálogo de confirmación de borrado */}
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
                        Confirmar Cancelación
                    </DialogTitle>
                    <DialogContent>
                        <Typography sx={{ mt: 1, mb: 2 }}>
                            ¿Estás seguro de que deseas borrar el horario especial?
                        </Typography>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button
                            onClick={handleDeleteSchedule}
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
            </DialogContent>
        </Dialog>
    );
}
