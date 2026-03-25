"use client";

import { useState } from "react";
import {
    Box,
    Button,
    Typography,
    TextField,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Checkbox,
    Dialog,
    DialogContent,
    Snackbar,
    Alert,
    // MenuItem,
} from "@mui/material";
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from "@mui/icons-material";

import { Service } from "@/app/components/helpers";

interface Props {
    data: Service[];
    onChange: (data: Service[]) => void;
    onNext: () => void;
    onBack: () => void;
}

export default function StepServices({ data, onChange, onNext, onBack }: Props) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [formData, setFormData] = useState<Service>({
        id: "",
        name: "",
        duration_minutes: 30,
        price: 0,
        is_active: true,
        created_at: "",
        updated_at: "",
    });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    const handleAdd = () => {
        setEditingService(null);
        setFormData({
            id: Date.now().toString(),
            name: "",
            duration_minutes: 30,
            price: 0,
            is_active: true,
            created_at: "",
            updated_at: "",
        });
        setErrors({});
        setDialogOpen(true);
    };

    const handleEdit = (service: Service) => {
        setEditingService(service);
        setFormData({ ...service });
        setErrors({});
        setDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        onChange(data.filter((s) => s.id !== id));
    };

    const handleSave = () => {
        const newErrors: { [key: string]: string } = {};

        if (!formData.name.trim()) {
            newErrors.name = "El nombre es obligatorio";
        } else {
            // Verificar si ya existe un servicio con el mismo nombre
            const duplicateName = data.some(
                (s) =>
                    s.name.toLowerCase().trim() === formData.name.toLowerCase().trim() &&
                    s.id !== formData.id
            );
            if (duplicateName) {
                newErrors.name = "Ya existe un servicio con este nombre";
            }
        }

        if (formData.duration_minutes <= 0) {
            newErrors.duration_minutes = "La duración debe ser mayor a 0";
        }
        if (formData.price < 0) {
            newErrors.price = "El precio no puede ser negativo";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        if (editingService) {
            // Editar servicio existente
            onChange(data.map((s) => (s.id === editingService.id ? formData : s)));
        } else {
            // Agregar nuevo servicio
            onChange([...data, formData]);
        }

        setDialogOpen(false);
    };

    const handleNext = () => {
        if (data.length === 0) {
            setAlertMessage("Debe agregar al menos un servicio");
            setShowErrorAlert(true);
            return;
        }
        onNext();
    };

    return (
        <Box>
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
                        fontWeight: 600,
                        color: "#262627ff",
                        fontSize: { xs: "18px", sm: "20px" },
                    }}
                >
                    Servicios
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAdd}
                    sx={{
                        height: 40,
                        backgroundColor: "#262627ff",
                        color: "white",
                        fontSize: "14px",
                        fontWeight: 600,
                        borderRadius: 0,
                        textTransform: "none",
                        "&:hover": {
                            backgroundColor: "#494950ff",
                        },
                    }}
                >
                    Agregar Servicio
                </Button>
            </Box>

            <Typography variant="body2" sx={{ mb: 3, color: "#666", fontSize: "14px" }}>
                Agregue los servicios que ofrece su empresa. Puede agregar, editar o eliminar
                servicios según necesite.
            </Typography>

            {data.length === 0 ? (
                <Box
                    sx={{
                        textAlign: "center",
                        py: 6,
                        border: "2px dashed #ddd",
                        backgroundColor: "#f9f9f9",
                    }}
                >
                    <Typography variant="body1" sx={{ color: "#999", mb: 2 }}>
                        No hay servicios agregados
                    </Typography>
                    <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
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
                        Agregar primer servicio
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
                                <TableCell sx={{ fontWeight: 600, fontSize: "14px" }}>
                                    Nombre
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: "14px" }}>
                                    Duración (min)
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: "14px" }}>
                                    Precio (€)
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, fontSize: "14px" }}>
                                    Activo
                                </TableCell>
                                <TableCell
                                    sx={{
                                        fontWeight: 600,
                                        fontSize: "14px",
                                        textAlign: "center",
                                    }}
                                >
                                    Acciones
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.map((service) => (
                                <TableRow key={service.id}>
                                    <TableCell sx={{ fontSize: "14px" }}>
                                        {service.name}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: "14px" }}>
                                        {service.duration_minutes}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: "14px" }}>
                                        {service.price.toFixed(2)}
                                    </TableCell>
                                    <TableCell>
                                        <Checkbox
                                            checked={service.is_active}
                                            disabled
                                            sx={{
                                                "&.Mui-checked": {
                                                    color: "#262627ff",
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleEdit(service)}
                                            sx={{ color: "#1976d2" }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleDelete(service.id)}
                                            sx={{ color: "#d32f2f" }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Dialog para agregar/editar servicio */}
            <Dialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                sx={{
                    "& .MuiDialog-paper": {
                        borderRadius: 0,
                    },
                }}
            >
                <DialogContent sx={{ p: 3 }}>
                    <Typography
                        variant="h6"
                        sx={{
                            mb: 3,
                            fontWeight: 600,
                            color: "#262627ff",
                        }}
                    >
                        {editingService ? "Editar Servicio" : "Nuevo Servicio"}
                    </Typography>

                    <TextField
                        fullWidth
                        label="Nombre del servicio"
                        value={formData.name}
                        onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                        }
                        error={!!errors.name}
                        helperText={errors.name}
                        sx={{
                            mb: 2,
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 0,
                                height: "45px",
                            },
                        }}
                    />

                    {/* Temporalmente se bloquea la duración fija a 30 minutos */}
                    {/* <TextField
                        select
                        fullWidth
                        label="Duración (minutos)"
                        value={formData.duration_minutes}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                duration_minutes: parseInt(e.target.value),
                            })
                        }
                        error={!!errors.duration_minutes}
                        helperText={errors.duration_minutes}
                        sx={{
                            mb: 2,
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 0,
                                height: "45px",
                            },
                        }}
                    >
                        {[30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480].map((minutes) => (
                            <MenuItem key={minutes} value={minutes}>
                                {minutes} min ({Math.floor(minutes / 60)}h {minutes % 60 > 0 ? `${minutes % 60}m` : ""})
                            </MenuItem>
                        ))}
                    </TextField> */}

                    <TextField
                        fullWidth
                        label="Duración (minutos)"
                        value="30 min"
                        disabled
                        error={!!errors.duration_minutes}
                        helperText={errors.duration_minutes}
                        sx={{
                            mb: 2,
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 0,
                                height: "45px",
                            },
                        }}
                    />

                    <TextField
                        fullWidth
                        type="number"
                        label="Precio (€)"
                        value={formData.price}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                price: parseFloat(e.target.value) || 0,
                            })
                        }
                        error={!!errors.price}
                        helperText={errors.price}
                        sx={{
                            mb: 2,
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 0,
                                height: "45px",
                            },
                        }}
                        slotProps={{
                            input: {
                                inputProps: {
                                    min: 0,
                                    step: 0.01,
                                },
                            },
                        }}
                    />

                    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                        <Checkbox
                            checked={formData.is_active}
                            onChange={(e) =>
                                setFormData({ ...formData, is_active: e.target.checked })
                            }
                            sx={{
                                "&.Mui-checked": {
                                    color: "#262627ff",
                                },
                            }}
                        />
                        <Typography sx={{ fontSize: "14px" }}>
                            Servicio activo
                        </Typography>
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
                            onClick={() => setDialogOpen(false)}
                            sx={{
                                height: 40,
                                minWidth: 100,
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
                                height: 40,
                                minWidth: 100,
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

            {/* Botones de navegación */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 4,
                }}
            >
                <Button
                    variant="outlined"
                    onClick={onBack}
                    sx={{
                        height: 45,
                        minWidth: 120,
                        borderColor: "#262627ff",
                        color: "#262627ff",
                        fontSize: "14px",
                        fontWeight: 600,
                        borderRadius: 0,
                        textTransform: "none",
                        "&:hover": {
                            borderColor: "#494950ff",
                            backgroundColor: "rgba(0, 0, 0, 0.04)",
                        },
                    }}
                >
                    Atrás
                </Button>
                <Button
                    variant="contained"
                    onClick={handleNext}
                    sx={{
                        height: 45,
                        minWidth: 150,
                        backgroundColor: "#262627ff",
                        color: "white",
                        fontSize: "14px",
                        fontWeight: 600,
                        borderRadius: 0,
                        textTransform: "none",
                        "&:hover": {
                            backgroundColor: "#494950ff",
                        },
                    }}
                >
                    Siguiente
                </Button>
            </Box>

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
