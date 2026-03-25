"use client";

import { useState } from "react";
import {
    Box,
    TextField,
    Button,
    Typography,
    InputAdornment,
    IconButton,
    Snackbar,
    Alert
} from "@mui/material";
import {
    Person,
    Lock,
    Visibility,
    VisibilityOff,
    Business,
    Phone,
    LocationOn,
    People,
} from "@mui/icons-material";

import { GET_LOCAL_BY_NAME } from "@/app/utils/config";
import { Company } from "@/app/components/helpers";

interface Props {
    data: Company;
    onChange: (data: Company) => void;
    onNext: () => void;
}

export default function StepCompanyData({ data, onChange, onNext }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    const handleChange = (field: keyof Company, value: string | number) => {
        onChange({ ...data, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: "" });
        }
    };

    const validateForm = (): boolean => {
        const newErrors: { [key: string]: string } = {};

        if (!data.username.trim()) {
            newErrors.username = "El nombre de usuario es obligatorio";
        }

        if (!data.password) {
            newErrors.password = "La contraseña es obligatoria";
        } else if (data.password.length < 6) {
            newErrors.password = "La contraseña debe tener al menos 6 caracteres";
        }

        if (!data.confirmPassword) {
            newErrors.confirmPassword = "Confirma tu contraseña";
        } else if (data.password !== data.confirmPassword) {
            newErrors.confirmPassword = "Las contraseñas no coinciden";
        }

        if (!data.name.trim()) {
            newErrors.name = "El nombre de la empresa es obligatorio";
        }

        if (!data.phone_number.trim()) {
            newErrors.phone_number = "El teléfono es obligatorio";
        } else if (!/^\d{9}$/.test(data.phone_number.replace(/\s/g, ""))) {
            newErrors.phone_number = "El teléfono debe tener 9 dígitos";
        }

        if (!data.address.trim()) {
            newErrors.address = "La dirección es obligatoria";
        }

        if (data.num_employees < 1) {
            newErrors.num_employees = "Debe tener al menos 1 empleado";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = async () => {
        if (validateForm()) {
            const response = await fetch(`${GET_LOCAL_BY_NAME}?username=${data.username}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error('Error loading employees');
            }

            const res = await response.json();

            if (res.localData) {
                setErrors({ ...errors, username: "El nombre de usuario ya está en uso" });

                setAlertMessage("El nombre de usuario ya está en uso");
                setShowErrorAlert(true);
                return;
            }

            onNext();
        }
    };

    return (
        <Box>
            <Typography
                variant="h6"
                sx={{
                    mb: 3,
                    fontWeight: 600,
                    color: "#262627ff",
                    fontSize: { xs: "18px", sm: "20px" },
                }}
            >
                Datos de la Empresa
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: 3,
                }}
            >
                {/* Credenciales de acceso */}
                <Box>
                    <Typography
                        variant="subtitle2"
                        sx={{
                            mb: 2,
                            fontWeight: 600,
                            color: "#666",
                            fontSize: "14px",
                        }}
                    >
                        Credenciales de Acceso
                    </Typography>

                    <TextField
                        fullWidth
                        type="text"
                        label="Nombre de usuario"
                        value={data.username}
                        onChange={(e) => handleChange("username", e.target.value)}
                        error={!!errors.username}
                        helperText={errors.username}
                        sx={{
                            mb: 2,
                            "& .MuiInputLabel-root": {
                                fontSize: "14px",
                                color: '#333333',
                                '&.Mui-focused': {
                                    color: '#333333',
                                },
                            },
                            "& .MuiOutlinedInput-root": {
                                height: "45px",
                                borderRadius: 0,
                                "& input": {
                                    fontSize: "14px",
                                },
                                '& fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#999',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#333333'
                                },

                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Person sx={{ color: "#666", fontSize: "20px" }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <TextField
                        fullWidth
                        type={showPassword ? "text" : "password"}
                        label="Contraseña"
                        value={data.password}
                        onChange={(e) => handleChange("password", e.target.value)}
                        error={!!errors.password}
                        helperText={errors.password}
                        sx={{
                            mb: 2,
                            "& .MuiInputLabel-root": {
                                fontSize: "14px",
                                color: '#333333',
                                '&.Mui-focused': {
                                    color: '#333333',
                                },
                            },
                            "& .MuiOutlinedInput-root": {
                                height: "45px",
                                borderRadius: 0,
                                "& input": {
                                    fontSize: "14px",
                                },
                                '& fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#999',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#333333'
                                },

                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock sx={{ color: "#666", fontSize: "20px" }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                            sx={{ color: "#666" }}
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <TextField
                        fullWidth
                        type={showConfirmPassword ? "text" : "password"}
                        label="Confirmar contraseña"
                        value={data.confirmPassword}
                        onChange={(e) => handleChange("confirmPassword", e.target.value)}
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword}
                        sx={{
                            mb: 2,
                            "& .MuiInputLabel-root": {
                                fontSize: "14px",
                                color: '#333333',
                                '&.Mui-focused': {
                                    color: '#333333',
                                },
                            },
                            "& .MuiOutlinedInput-root": {
                                height: "45px",
                                borderRadius: 0,
                                "& input": {
                                    fontSize: "14px",
                                },
                                '& fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#999',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#333333'
                                },

                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock sx={{ color: "#666", fontSize: "20px" }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() =>
                                                setShowConfirmPassword(!showConfirmPassword)
                                            }
                                            edge="end"
                                            sx={{ color: "#666" }}
                                        >
                                            {showConfirmPassword ? (
                                                <VisibilityOff />
                                            ) : (
                                                <Visibility />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                </Box>

                {/* Información de la empresa */}
                <Box>
                    <Typography
                        variant="subtitle2"
                        sx={{
                            mb: 2,
                            fontWeight: 600,
                            color: "#666",
                            fontSize: "14px",
                        }}
                    >
                        Información de la Empresa
                    </Typography>

                    <TextField
                        fullWidth
                        label="Nombre de la empresa"
                        value={data.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        error={!!errors.name}
                        helperText={errors.name}
                        sx={{
                            mb: 2,
                            "& .MuiInputLabel-root": {
                                fontSize: "14px",
                                color: '#333333',
                                '&.Mui-focused': {
                                    color: '#333333',
                                },
                            },
                            "& .MuiOutlinedInput-root": {
                                height: "45px",
                                borderRadius: 0,
                                "& input": {
                                    fontSize: "14px",
                                },
                                '& fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#999',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#333333'
                                },

                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Business sx={{ color: "#666", fontSize: "20px" }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <TextField
                        fullWidth
                        type="number"
                        label="Teléfono"
                        value={data.phone_number}
                        onChange={(e) => handleChange("phone_number", e.target.value)}
                        error={!!errors.phone_number}
                        helperText={errors.phone_number}
                        placeholder="Sin prefijo (+34), solo número"
                        sx={{
                            mb: 2,
                            "& .MuiInputLabel-root": {
                                fontSize: "14px",
                                color: '#333333',
                                '&.Mui-focused': {
                                    color: '#333333',
                                },
                            },
                            "& .MuiOutlinedInput-root": {
                                height: "45px",
                                borderRadius: 0,
                                "& input": {
                                    fontSize: "14px",
                                },
                                '& fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#999',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#333333'
                                },

                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Phone sx={{ color: "#666", fontSize: "20px" }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <TextField
                        fullWidth
                        label="Dirección"
                        value={data.address}
                        onChange={(e) => handleChange("address", e.target.value)}
                        error={!!errors.address}
                        helperText={errors.address}
                        sx={{
                            mb: 2,
                            "& .MuiInputLabel-root": {
                                fontSize: "14px",
                                color: '#333333',
                                '&.Mui-focused': {
                                    color: '#333333',
                                },
                            },
                            "& .MuiOutlinedInput-root": {
                                height: "45px",
                                borderRadius: 0,
                                "& input": {
                                    fontSize: "14px",
                                },
                                '& fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#999',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#333333'
                                },

                            },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LocationOn sx={{ color: "#666", fontSize: "20px" }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    
                </Box>
            </Box>

            {/* Botón siguiente */}
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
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
