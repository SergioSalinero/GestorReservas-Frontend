"use client";

import { useState } from "react";
import {
    Box,
    Dialog,
    DialogContent,
    Typography,
    Button,
    TextField,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Snackbar,
    Alert,
    DialogTitle,
    DialogActions
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/es";
import utc from "dayjs/plugin/utc";
import { useRouter } from "next/navigation";

import { TimeBlocks, EmployeeSchedules, formatTimeBlockLabel } from "@/app/components/helpers";
import { POST_TIME_BLOCK, POST_EDIT_TIME_BLOCK, POST_DELETE_TIME_BLOCKS } from "@/app/utils/config";

interface Props {
    open: boolean;
    onClose: () => void;
    timeBlocks: TimeBlocks[];
    schedules: EmployeeSchedules[];
    onTimeBlocksChange: (timeBlocks: TimeBlocks[]) => void;
    storedToken: string;
}

export default function TimeBlocksDialog({
    open,
    onClose,
    timeBlocks,
    schedules,
    onTimeBlocksChange,
    storedToken,
}: Props) {
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingBlock, setEditingBlock] = useState<TimeBlocks | null>(null);
    const [formData, setFormData] = useState<{
        morning_opening_time: string | null;
        morning_closing_time: string | null;
        afternoon_opening_time: string | null;
        afternoon_closing_time: string | null;
        color: string;
    }>({
        morning_opening_time: null,
        morning_closing_time: null,
        afternoon_opening_time: null,
        afternoon_closing_time: null,
        color: "#262627ff",
    });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [alertMessage, setAlertMessage] = useState("");
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [blockIdToDelete, setBlockIdToDelete] = useState<string | null>(null);

    const router = useRouter();

    //dayjs.locale("es");
    dayjs.extend(utc);

    const handleAdd = () => {
        setEditingBlock(null);
        setFormData({
            morning_opening_time: null,
            morning_closing_time: null,
            afternoon_opening_time: null,
            afternoon_closing_time: null,
            color: "#262627ff",
        });
        setErrors({});
        setEditDialogOpen(true);
    };

    const handleEdit = (block: TimeBlocks) => {
        setEditingBlock(block);
        setFormData({
            morning_opening_time: block.morning_opening_time,
            morning_closing_time: block.morning_closing_time,
            afternoon_opening_time: block.afternoon_opening_time,
            afternoon_closing_time: block.afternoon_closing_time,
            color: block.color || "#262627ff",
        });
        setErrors({});
        setEditDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        setBlockIdToDelete(id);
        setShowDeleteDialog(true);
    };

    const handleDeleteTimeBlock = async () => {

        try {
            const response = await fetch(POST_DELETE_TIME_BLOCKS, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    timeBlocksData: { id: blockIdToDelete },
                })
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    setShowErrorAlert(true);
                    setAlertMessage("Error al eliminar el bloque de tiempo");
                } else {
                    setShowSuccessAlert(true);
                    setAlertMessage("Bloque de tiempo eliminado con éxito");
                    setShowDeleteDialog(false);
                    onTimeBlocksChange(timeBlocks.filter((tb) => tb.id !== blockIdToDelete));
                }
            }
        } catch (error) {
            setAlertMessage(`Error eliminando el bloque de tiempo: ${error}`);
            setShowErrorAlert(true);
        }
    }

    const validateForm = (): boolean => {
        const newErrors: { [key: string]: string } = {};

        const { morning_opening_time, morning_closing_time, afternoon_opening_time, afternoon_closing_time } = formData;

        // Validar que si hay cierre debe haber apertura y viceversa
        if (morning_closing_time && !morning_opening_time) {
            newErrors.morning_opening_time = "Falta hora de apertura";
        }
        if (!morning_closing_time && morning_opening_time) {
            newErrors.morning_closing_time = "Falta hora de cierre";
        }
        if (afternoon_closing_time && !afternoon_opening_time) {
            newErrors.afternoon_opening_time = "Falta hora de apertura";
        }
        if (!afternoon_closing_time && afternoon_opening_time) {
            newErrors.afternoon_closing_time = "Falta hora de cierre";
        }

        // Validar que cierre sea posterior a apertura
        if (morning_opening_time && morning_closing_time && morning_opening_time >= morning_closing_time) {
            newErrors.morning_closing_time = "El cierre debe ser posterior a la apertura";
        }
        if (afternoon_opening_time && afternoon_closing_time && afternoon_opening_time >= afternoon_closing_time) {
            newErrors.afternoon_closing_time = "El cierre debe ser posterior a la apertura";
        }

        // Al menos un horario debe estar definido
        if (!morning_opening_time && !morning_closing_time && !afternoon_opening_time && !afternoon_closing_time) {
            newErrors.general = "Debe establecer al menos un horario";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        if (editingBlock) {
            // Editar bloque existente
            try {
                const response = await fetch(POST_EDIT_TIME_BLOCK, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                    body: JSON.stringify({
                        timeBlocksData: {
                            id: editingBlock.id,
                            morning_opening_time: formData.morning_opening_time,
                            morning_closing_time: formData.morning_closing_time,
                            afternoon_opening_time: formData.afternoon_opening_time,
                            afternoon_closing_time: formData.afternoon_closing_time,
                            color: formData.color,
                        }
                    })
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        setShowErrorAlert(true);
                        setAlertMessage("Error al guardar el bloque de tiempo");
                    } else {
                        setShowSuccessAlert(true);
                        setAlertMessage("Bloque de tiempo guardado con éxito");
                        setErrors({});

                        const updatedBlocks = timeBlocks.map((tb) =>
                            tb.id === editingBlock.id
                                ? {
                                    ...tb,
                                    ...formData,
                                }
                                : tb
                        );

                        onTimeBlocksChange(updatedBlocks);
                    }
                }
            } catch (error) {
                setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
                setShowErrorAlert(true);
            }
        } else {
            // Agregar nuevo bloque
            try {
                const response = await fetch(POST_TIME_BLOCK, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                    body: JSON.stringify({
                        timeBlocksData: {
                            morning_opening_time: formData.morning_opening_time,
                            morning_closing_time: formData.morning_closing_time,
                            afternoon_opening_time: formData.afternoon_opening_time,
                            afternoon_closing_time: formData.afternoon_closing_time,
                            color: formData.color,
                        }
                    })
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        setShowErrorAlert(true);
                        setAlertMessage("Error al guardar el bloque de tiempo");
                    } else {
                        setShowSuccessAlert(true);
                        setAlertMessage("Bloque de tiempo guardado con éxito");
                        setErrors({});

                        const data = await response.json();
                        const timeBlocksData = data.timeBlocksData;
                        const newBlock: TimeBlocks = {
                            id: timeBlocksData.id,
                            morning_opening_time: timeBlocksData.morning_opening_time,
                            morning_closing_time: timeBlocksData.morning_closing_time,
                            afternoon_opening_time: timeBlocksData.afternoon_opening_time,
                            afternoon_closing_time: timeBlocksData.afternoon_closing_time,
                            color: timeBlocksData.color,
                            created_at: timeBlocksData.created_at,
                            updated_at: timeBlocksData.updated_at,
                        };

                        onTimeBlocksChange([...timeBlocks, newBlock]);
                    }
                }
            } catch (error) {
                setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
                setShowErrorAlert(true);
            }
        }

        setEditDialogOpen(false);
    };

    const getAssignmentCount = (timeBlockId: string): number => {
        return schedules.filter(s => s.time_block_id === timeBlockId).length;
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                fullWidth
                maxWidth="lg"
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
                <DialogContent sx={{ p: 3 }}>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 3,
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{
                                fontSize: { md: '35px', lg: '35px', xs: '28px' },
                                fontFamily: 'Calibri, sans-serif',
                                fontWeight: 'light',
                                color: "#262627ff",
                            }}
                        >
                            Etiquetas Horarias
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            onClick={handleAdd}
                            sx={{
                                backgroundColor: "#262627ff",
                                color: "white",
                                borderRadius: 0,
                                textTransform: "none",
                                "&:hover": {
                                    backgroundColor: "#494950ff",
                                },
                            }}
                        >
                            Nueva Etiqueta
                        </Button>
                    </Box>

                    <Typography variant="body2" sx={{ mb: 3, color: "#666", fontSize: "14px" }}>
                        Las etiquetas horarias son plantillas reutilizables que puedes asignar a
                        los días de trabajo de tus empleados.
                    </Typography>

                    {timeBlocks.length === 0 ? (
                        <Box
                            sx={{
                                textAlign: "center",
                                py: 6,
                                border: "2px dashed #ddd",
                                backgroundColor: "#f9f9f9",
                            }}
                        >
                            <Typography variant="body1" sx={{ color: "#999", mb: 2 }}>
                                No hay etiquetas horarias creadas
                            </Typography>
                            <Button
                                variant="outlined"
                                startIcon={<Add />}
                                onClick={handleAdd}
                                sx={{
                                    borderColor: "#262627ff",
                                    color: "#262627ff",
                                    borderRadius: 0,
                                    textTransform: "none",
                                    "&:hover": {
                                        borderColor: "#494950ff",
                                        backgroundColor: "rgba(0, 0, 0, 0.04)",
                                    },
                                }}
                            >
                                Crear primera etiqueta
                            </Button>
                        </Box>
                    ) : (
                        <TableContainer
                            component={Paper}
                            sx={{
                                boxShadow: "none",
                                border: "1px solid #ddd",
                                borderRadius: 0,
                            }}
                        >
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                                        <TableCell sx={{ fontWeight: 600, color: "#262627ff", fontSize: "14px" }}>
                                            Horario
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: "#262627ff", fontSize: "14px", textAlign: "center" }}>
                                            Asignaciones
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: "#262627ff", fontSize: "14px", textAlign: "right" }}>
                                            Acciones
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {timeBlocks.map((block) => {
                                        const assignmentCount = getAssignmentCount(block.id);
                                        return (
                                            <TableRow
                                                key={block.id}
                                                sx={{
                                                    borderLeft: `4px solid ${block.color || "#262627ff"}`,
                                                    "&:hover": { backgroundColor: "#f9f9f9" },
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: "14px" }}>
                                                    {formatTimeBlockLabel(block)}
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "center" }}>
                                                    <Chip
                                                        label={assignmentCount}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: assignmentCount > 0 ? "#43a047" : "#e0e0e0",
                                                            color: assignmentCount > 0 ? "white" : "#666",
                                                            fontWeight: 600,
                                                            fontSize: "12px",
                                                            minWidth: "32px",
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ textAlign: "right" }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleEdit(block)}
                                                        sx={{
                                                            color: "#262627ff",
                                                            "&:hover": {
                                                                backgroundColor: "rgba(0, 0, 0, 0.04)",
                                                            },
                                                        }}
                                                    >
                                                        <Edit fontSize="small" />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleDelete(block.id)}
                                                        sx={{
                                                            color: assignmentCount > 0 ? "#ccc" : "#d32f2f",
                                                            "&:hover": {
                                                                backgroundColor: "rgba(211, 47, 47, 0.04)",
                                                            },
                                                        }}
                                                    >
                                                        <Delete fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                        <Button
                            variant="outlined"
                            onClick={onClose}
                            sx={{
                                borderColor: "#262627ff",
                                color: "#262627ff",
                                borderRadius: 0,
                                textTransform: "none",
                                "&:hover": {
                                    borderColor: "#494950ff",
                                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                                },
                            }}
                        >
                            Cerrar
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>

            {/* Dialog para crear/editar etiqueta */}
            <Dialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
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
                <DialogContent sx={{ p: 3 }}>
                    <Typography
                        variant="h6"
                        sx={{
                            mb: 3,
                            fontSize: { md: '35px', lg: '35px', xs: '35px' },
                            fontFamily: 'Calibri, sans-serif',
                            fontWeight: 'light',
                            color: "#262627ff",
                        }}
                    >
                        {editingBlock ? "Editar Etiqueta" : "Nueva Etiqueta"}
                    </Typography>

                    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                        {/* Horario de mañana */}
                        <Box sx={{ mb: 3 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    display: "block",
                                    mb: 1,
                                    fontWeight: 600,
                                    color: "#666",
                                }}
                            >
                                Mañana
                            </Typography>
                            <Box sx={{ display: "flex", gap: 2 }}>
                                <TimePicker
                                    label="Apertura"
                                    value={
                                        formData.morning_opening_time
                                            ? dayjs(formData.morning_opening_time, "HH:mm")
                                            : null
                                    }
                                    onChange={(newValue: Dayjs | null) => {
                                        setFormData({
                                            ...formData,
                                            morning_opening_time: newValue
                                                ? newValue.format("HH:mm")
                                                : null,
                                        });
                                    }}
                                    ampm={false}
                                    slotProps={{
                                        textField: {
                                            size: "small",
                                            error: !!errors.morning_opening_time,
                                            helperText: errors.morning_opening_time,
                                            sx: {
                                                flex: 1,
                                                "& .MuiOutlinedInput-root": {
                                                    borderRadius: 0,
                                                    height: "40px",
                                                },
                                            },
                                        },
                                    }}
                                />
                                <TimePicker
                                    label="Cierre"
                                    value={
                                        formData.morning_closing_time
                                            ? dayjs(formData.morning_closing_time, "HH:mm")
                                            : null
                                    }
                                    onChange={(newValue: Dayjs | null) => {
                                        setFormData({
                                            ...formData,
                                            morning_closing_time: newValue
                                                ? newValue.format("HH:mm")
                                                : null,
                                        });
                                    }}
                                    ampm={false}
                                    slotProps={{
                                        textField: {
                                            size: "small",
                                            error: !!errors.morning_closing_time,
                                            helperText: errors.morning_closing_time,
                                            sx: {
                                                flex: 1,
                                                "& .MuiOutlinedInput-root": {
                                                    borderRadius: 0,
                                                    height: "40px",
                                                },
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </Box>

                        {/* Horario de tarde */}
                        <Box sx={{ mb: 2 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    display: "block",
                                    mb: 1,
                                    fontWeight: 600,
                                    color: "#666",
                                }}
                            >
                                Tarde
                            </Typography>
                            <Box sx={{ display: "flex", gap: 2 }}>
                                <TimePicker
                                    label="Apertura"
                                    value={
                                        formData.afternoon_opening_time
                                            ? dayjs(formData.afternoon_opening_time, "HH:mm")
                                            : null
                                    }
                                    onChange={(newValue: Dayjs | null) => {
                                        setFormData({
                                            ...formData,
                                            afternoon_opening_time: newValue
                                                ? newValue.format("HH:mm")
                                                : null,
                                        });
                                    }}
                                    ampm={false}
                                    slotProps={{
                                        textField: {
                                            size: "small",
                                            error: !!errors.afternoon_opening_time,
                                            helperText: errors.afternoon_opening_time,
                                            sx: {
                                                flex: 1,
                                                "& .MuiOutlinedInput-root": {
                                                    borderRadius: 0,
                                                    height: "40px",
                                                },
                                            },
                                        },
                                    }}
                                />
                                <TimePicker
                                    label="Cierre"
                                    value={
                                        formData.afternoon_closing_time
                                            ? dayjs(formData.afternoon_closing_time, "HH:mm")
                                            : null
                                    }
                                    onChange={(newValue: Dayjs | null) => {
                                        setFormData({
                                            ...formData,
                                            afternoon_closing_time: newValue
                                                ? newValue.format("HH:mm")
                                                : null,
                                        });
                                    }}
                                    ampm={false}
                                    slotProps={{
                                        textField: {
                                            size: "small",
                                            error: !!errors.afternoon_closing_time,
                                            helperText: errors.afternoon_closing_time,
                                            sx: {
                                                flex: 1,
                                                "& .MuiOutlinedInput-root": {
                                                    borderRadius: 0,
                                                    height: "40px",
                                                },
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </Box>

                        {errors.general && (
                            <Typography
                                variant="caption"
                                sx={{ color: "#d32f2f", display: "block", mb: 2 }}
                            >
                                {errors.general}
                            </Typography>
                        )}
                    </LocalizationProvider>

                    {/* Selector de Color */}
                    <Box sx={{ mt: 3, mb: 2 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                display: "block",
                                mb: 1,
                                fontWeight: 600,
                                color: "#666",
                            }}
                        >
                            Color de etiqueta
                        </Typography>
                        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
                            {["#262627ff", "#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#00acc1", "#fdd835"].map((colorOption) => (
                                <Box
                                    key={colorOption}
                                    onClick={() => setFormData({ ...formData, color: colorOption })}
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        backgroundColor: colorOption,
                                        borderRadius: "4px",
                                        cursor: "pointer",
                                        border: formData.color === colorOption ? "3px solid #000" : "2px solid #ddd",
                                        transition: "all 0.2s",
                                        "&:hover": {
                                            transform: "scale(1.1)",
                                            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                                        },
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 2,
                            mt: 3,
                        }}
                    >
                        <Button
                            variant="outlined"
                            onClick={() => setEditDialogOpen(false)}
                            sx={{
                                borderColor: "#262627ff",
                                color: "#262627ff",
                                borderRadius: 0,
                                textTransform: "none",
                                "&:hover": {
                                    borderColor: "#494950ff",
                                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                                },
                            }}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            sx={{
                                backgroundColor: "#262627ff",
                                color: "white",
                                borderRadius: 0,
                                textTransform: "none",
                                "&:hover": {
                                    backgroundColor: "#494950ff",
                                },
                            }}
                        >
                            Guardar
                        </Button>
                    </Box>
                </DialogContent>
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
                        ¿Estás seguro de que deseas eliminar este bloque de tiempo? Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleDeleteTimeBlock}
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
        </>
    );
}
