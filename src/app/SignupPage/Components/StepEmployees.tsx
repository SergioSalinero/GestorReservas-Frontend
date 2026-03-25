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
    CircularProgress,
} from "@mui/material";
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from "@mui/icons-material";

import { Employee } from "@/app/components/helpers";

interface Props {
    data: Employee[];
    onChange: (data: Employee[]) => void;
    onFinish: () => void;
    onBack: () => void;
    loading: boolean;
}

export default function StepEmployees({
    data,
    onChange,
    onFinish,
    onBack,
    loading,
}: Props) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [formData, setFormData] = useState<Employee>({
        id: "",
        name: "",
        is_active: true,
        created_at: "",
        updated_at: "",
    });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    const handleAdd = () => {
        setEditingEmployee(null);
        setFormData({
            id: Date.now().toString(),
            name: "",
            is_active: true,
            created_at: "",
            updated_at: "",
        });
        setErrors({});
        setDialogOpen(true);
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setFormData({ ...employee });
        setErrors({});
        setDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        onChange(data.filter((e) => e.id !== id));
    };

    const handleSave = () => {
        const newErrors: { [key: string]: string } = {};

        if (!formData.name.trim()) {
            newErrors.name = "El nombre es obligatorio";
        } else {
            // Verificar si ya existe un empleado con el mismo nombre
            const duplicateName = data.some(
                (e) =>
                    e.name.toLowerCase().trim() === formData.name.toLowerCase().trim() &&
                    e.id !== formData.id
            );
            if (duplicateName) {
                newErrors.name = "Ya existe un empleado con este nombre";
            }
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        if (editingEmployee) {
            // Editar empleado existente
            onChange(data.map((e) => (e.id === editingEmployee.id ? formData : e)));
        } else {
            // Agregar nuevo empleado
            onChange([...data, formData]);
        }

        setDialogOpen(false);
    };

    const handleFinish = () => {
        if (data.length === 0) {
            setAlertMessage("Debe agregar al menos un empleado");
            setShowErrorAlert(true);
            return;
        }
        onFinish();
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
                    Empleados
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
                    Agregar Empleado
                </Button>
            </Box>

            <Typography variant="body2" sx={{ mb: 3, color: "#666", fontSize: "14px" }}>
                Agregue los empleados que trabajarán en su empresa. Puede agregar, editar o
                eliminar empleados según necesite.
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
                        No hay empleados agregados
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
                        Agregar primer empleado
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
                            {data.map((employee) => (
                                <TableRow key={employee.id}>
                                    <TableCell sx={{ fontSize: "14px" }}>
                                        {employee.name}
                                    </TableCell>
                                    <TableCell>
                                        <Checkbox
                                            checked={employee.is_active}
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
                                            onClick={() => handleEdit(employee)}
                                            sx={{ color: "#1976d2" }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleDelete(employee.id)}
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

            {/* Dialog para agregar/editar empleado */}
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
                        {editingEmployee ? "Editar Empleado" : "Nuevo Empleado"}
                    </Typography>

                    <TextField
                        fullWidth
                        label="Nombre del empleado"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                        <Typography sx={{ fontSize: "14px" }}>Empleado activo</Typography>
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
                    disabled={loading}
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
                        "&:disabled": {
                            borderColor: "#ccc",
                            color: "#999",
                        },
                    }}
                >
                    Atrás
                </Button>
                <Button
                    variant="contained"
                    onClick={handleFinish}
                    disabled={loading}
                    sx={{
                        height: 45,
                        minWidth: 150,
                        backgroundColor: "#4caf50",
                        color: "white",
                        fontSize: "14px",
                        fontWeight: 600,
                        borderRadius: 0,
                        textTransform: "none",
                        "&:hover": {
                            backgroundColor: "#45a049",
                        },
                        "&:disabled": {
                            backgroundColor: "#ccc",
                            color: "#999",
                        },
                    }}
                >
                    {loading ? (
                        <CircularProgress size={20} sx={{ color: "white" }} />
                    ) : (
                        "Finalizar Registro"
                    )}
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
