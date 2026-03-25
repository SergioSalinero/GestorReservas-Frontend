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

import { POST_RESET_PASSWORD } from "@/app/utils/config";
import { Company } from "@/app/components/helpers";

interface Props {
    username: string;
    password: string;
    onChange: (newPassword: string) => void;
    onFinish: () => void;
}

export default function StepCompanyData({ username, password, onChange, onFinish }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");


    const validateForm = (): boolean => {
        const newErrors: { [key: string]: string } = {};

        if (!password) {
            newErrors.password = "La contraseña es obligatoria";
        } else if (password.length < 6) {
            newErrors.password = "La contraseña debe tener al menos 6 caracteres";
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = "Confirma tu contraseña";
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = "Las contraseñas no coinciden";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleFinish = async () => {
        if (validateForm()) {
            /*const response = await fetch(POST_RESET_PASSWORD, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: username,
                    newPassword: password
                }),
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error('Error resetting password');
            }*/

            onFinish();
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
                Establecer nueva contraseña
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    gap: 3,
                    ml: {md: '20%'},
                    mb: 8,
                    width: {md: '55%'}
                }}
            >
                {/* Credenciales de acceso */}
                <Box>
                    <TextField
                        fullWidth
                        type={showPassword ? "text" : "password"}
                        label="Nueva contraseña"
                        value={password}
                        onChange={(e) => onChange(e.target.value)}
                        error={!!errors.password}
                        helperText={errors.password}
                        sx={{
                            mt: 2,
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
                        label="Confirmar nueva contraseña"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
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
            </Box>

            {/* Botón siguiente */}
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
                <Button
                    variant="contained"
                    onClick={handleFinish}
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
                    Finalizar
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
