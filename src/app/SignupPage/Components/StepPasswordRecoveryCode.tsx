"use client";

import {
    Box,

    Button,
    Typography,
} from "@mui/material";

interface Props {
    PasswordRecoveryCode: string;
    onNext: () => void;
    onBack: () => void;
}

export default function StepPasswordRecoveryCode({ PasswordRecoveryCode,onNext, onBack }: Props) {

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
                Código de recuperación de contraseña
            </Typography>

            <Typography
                variant="subtitle2"
                sx={{
                    mb: 2,
                    fontWeight: 400,
                    color: "#666",
                    fontSize: "14px",
                }}
            >
                Guarde este código. Será solicitado en caso de perder su contraseña.
            </Typography>

            <Typography
                variant="h1"
                sx={{
                    mt: 10,
                    mb: 11,
                    fontWeight: 600,
                    color: "#090909",
                    fontSize: "55px",
                    textAlign: "center",
                }}
            >
                {PasswordRecoveryCode}
            </Typography>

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
                    onClick={() => onNext()}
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
        </Box>
    );
}
