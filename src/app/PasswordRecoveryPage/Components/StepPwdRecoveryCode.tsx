"use client";

import { useState, useRef, useCallback } from "react";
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

import { GET_LOCAL_BY_NAME, POST_VERIFY_PASSWORD_RECOVERY_CODE } from "@/app/utils/config";

interface Props {
    username: string;
    onChange: (username: string) => void;
    onNext: () => void;
}

export default function StepCompanyData({ username, onChange,onNext }: Props) {
    const [showPasswordRecoveryCode, setShowPasswordRecoveryCode] = useState(false);
    const [recoveryCode, setRecoveryCode] = useState<string[]>([...Array(4).fill(""), '-', ...Array(4).fill("")]);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    
    // Referencias para cada input
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const handleCodeChange = useCallback((index: number, value: string) => {
        // Solo permitir números y letras, convertir a mayúsculas
        if (value && !/^[a-zA-Z0-9]$/.test(value)) return;

        const newCode = [...recoveryCode];
        newCode[index] = value.toUpperCase();
        setRecoveryCode(newCode);

        // Auto-focus al siguiente input si se escribió un carácter
        if (value) {
            let nextIndex = index + 1;
            if (nextIndex === 4) nextIndex = 5;
            if (nextIndex < 9) {
                inputRefs.current[nextIndex]?.focus();
            }
        }
    }, [recoveryCode]);

    const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
        // Retroceder al input anterior con Backspace
        if (e.key === 'Backspace' && !recoveryCode[index] && index > 0) {
            let prevIndex = index - 1;
            if (prevIndex === 4) prevIndex = 3;
            inputRefs.current[prevIndex]?.focus();
        }
    }, [recoveryCode]);

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text');
        const characters = pastedData.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase();
        
        const newCode = [...Array(4).fill(""), '-', ...Array(4).fill("")];
        for (let i = 0; i < characters.length; i++) {
            if (i < 4) {
                newCode[i] = characters[i];
            } else {
                newCode[i + 1] = characters[i];
            }
        }
        setRecoveryCode(newCode);
        
        // Enfocar el siguiente input vacío o el último
        const nextEmptyIndex = newCode.findIndex((val, idx) => idx !== 4 && idx >= (characters.length < 4 ? characters.length : characters.length + 1) && !val);
        if (nextEmptyIndex !== -1) {
            inputRefs.current[nextEmptyIndex]?.focus();
        } else if (characters.length === 8) {
            inputRefs.current[8]?.focus();
        }
    };

    const handleNext = async () => {
        const code = recoveryCode.join('');

        const response = await fetch(POST_VERIFY_PASSWORD_RECOVERY_CODE, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                username: username,
                passwordRecoveryCode: code
            }),
            cache: "no-store"
        });

        if (!response.ok) {
            setErrors({ ...errors, username: "El usuario o el código de recuperación es inválido", recoveryCode: '' });

            setAlertMessage("El usuario o el código de recuperación es inválido");
            setShowErrorAlert(true);
            return;
        }

        onNext();
    };

    return (
        <Box>
            <Typography
                variant="h6"
                sx={{
                    mb: 8,
                    fontWeight: 600,
                    color: "#262627ff",
                    fontSize: { xs: "18px", sm: "20px" },
                }}
            >
                Código de recuperación de contraseña
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    gap: 3,
                    ml: {md: '20%'},
                    mb: 8
                }}
            >
                {/* Credenciales de recuperación */}
                <Box>
                    <TextField
                        fullWidth
                        type="text"
                        label="Nombre de usuario"
                        value={username}
                        onChange={(e) => onChange(e.target.value)}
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

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                mb: 1.5,
                                fontWeight: 500,
                                color: '#333333',
                                fontSize: "14px",
                            }}
                        >
                            Código de recuperación
                        </Typography>
                        <Box
                            sx={{
                                display: 'flex',
                                gap: { xs: 0.5, sm: 1 },
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexWrap: 'nowrap'
                            }}
                        >
                            {recoveryCode.map((digit, index) => (
                                // Renderizar el guión sin input en la posición 4
                                index === 4 ? (
                                    <Typography
                                        key={index}
                                        sx={{
                                            mx: { xs: 0.5, sm: 1 },
                                            fontSize: { xs: '20px', sm: '24px' },
                                            fontWeight: 600,
                                            color: '#666'
                                        }}
                                    >
                                        -
                                    </Typography>
                                ) : (
                                    <Box key={index} sx={{ display: 'flex', alignItems: 'center' }}>
                                        <TextField
                                            inputRef={(el) => (inputRefs.current[index] = el)}
                                            value={digit}
                                            onChange={(e) => handleCodeChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            onPaste={index === 0 ? handlePaste : undefined}
                                            inputProps={{
                                                maxLength: 1,
                                                style: {
                                                    textAlign: 'center',
                                                    fontSize: '18px',
                                                    fontWeight: 600,
                                                    padding: '10px'
                                                }
                                            }}
                                            sx={{
                                                width: { xs: '35px', sm: '45px' },
                                                '& .MuiOutlinedInput-root': {
                                                    height: { xs: '35px', sm: '45px' },
                                                    borderRadius: 0,
                                                    '& fieldset': {
                                                        borderColor: '#d0d0d0',
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: '#999',
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: '#333333',
                                                        borderWidth: '2px'
                                                    },
                                                },
                                            }}
                                        />
                                    </Box>
                                )
                            ))}
                        </Box>
                        {errors.recoveryCode && (
                            <Typography
                                sx={{
                                    color: '#d32f2f',
                                    fontSize: '12px',
                                    mt: 0.5,
                                    ml: 1.75
                                }}
                            >
                                {errors.recoveryCode}
                            </Typography>
                        )}
                    </Box>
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

            <Typography
                variant="subtitle2"
                sx={{
                    mt: 5,
                    fontWeight: 400,
                    color: "#666",
                    fontSize: "14px",
                    textAlign: "center",
                }}
            >
                ¿No recuerda el usuario o el código de recuperación? Contáctenos al númer +34 605 48 86 42.
            </Typography>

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
