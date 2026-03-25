"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
    Box,
    Card,
    CardContent,
    Button,
    Typography,
    Stepper,
    Step,
    StepLabel,
    Alert,
} from "@mui/material";
import {
    Pin,
    Password,
    Business
} from "@mui/icons-material";
import { POST_SIGNUP } from '@/app/utils/config';
import StepPwdRecoveryCode from "@/app/PasswordRecoveryPage/Components/StepPwdRecoveryCode";
import StepNewPassword from "@/app/PasswordRecoveryPage/Components/StepNewPassword";
import Footer from "@/app/components/Footer";

import { Company, Schedules, Service, Employee } from "@/app/components/helpers";
import { POST_RESET_PASSWORD } from "@/app/utils/config";


const steps = ["Código de recuperación", "Establecer nueva contraseña"];

export default function PasswordRecoveryPageClient() {
    const [activeStep, setActiveStep] = useState(0);
    const [username, setUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const router = useRouter();

    const handleNext = () => {
        setError("");
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };

    const handleFinish = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(POST_RESET_PASSWORD, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: username,
                    newPassword: newPassword
                }),
            });

            if (!response.ok) {
                throw new Error("Error al cambiar la contraseña");
            }

            router.push("/LoginPage");
        } catch (err: any) {
            setError(err.message || "Error al completar el cambio de contraseña");
        } finally {
            setLoading(false);
        }
    };

    const getStepIcon = (step: number) => {
        switch (step) {
            case 0:
                return <Pin />;
            case 1:
                return <Password />;
            default:
                return null;
        }
    };

    const renderStepContent = (step: number) => {
        switch (step) {
            case 0:
                return (
                    <StepPwdRecoveryCode
                        username={username}
                        onChange={setUsername}
                        onNext={handleNext}
                    />
                );
            case 1:
                return (
                    <StepNewPassword
                        username={username}
                        password={newPassword}
                        onChange={setNewPassword}
                        onFinish={handleFinish}
                    />
                )
            default:
                return null;
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                backgroundColor: "#f1f1f1ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: { xs: 1, sm: 2 },
                py: { xs: 2, sm: 4 },
            }}
        >
            <Card
                sx={{
                    width: { xs: "100%", sm: "90%", md: "80%", lg: "70%" },
                    maxWidth: 1200,
                    backgroundColor: "white",
                    borderRadius: 0,
                    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
                    "&:hover": {
                        boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
                    },
                    overflow: "hidden",
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        backgroundColor: "#262627ff",
                        color: "white",
                        padding: { xs: 1, sm: 1.3, md: 2 },
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                        flexWrap: "wrap",
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, }}>
                            <Image
                                src="/Logo-ReservIA.ico"
                                alt="ReservIA Logo"
                                width={110}
                                height={52}
                            />
                        </Box>
                    </Box>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            fontSize: { xs: "13px", sm: "16px", md: "18px" },
                            opacity: 0.9,
                            fontWeight: 400,
                        }}
                    >
                        Recuperaión de contraseña
                    </Typography>
                </Box>

                <CardContent sx={{ padding: { xs: 2, sm: 3, md: 4 } }}>
                    {/* Stepper */}
                    <Box sx={{ mb: 4 }}>
                        <Stepper activeStep={activeStep} alternativeLabel>
                            {steps.map((label, index) => (
                                <Step key={label}>
                                    <StepLabel
                                        StepIconComponent={() => (
                                            <Box
                                                sx={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: "50%",
                                                    backgroundColor:
                                                        activeStep === index
                                                            ? "#262627ff"
                                                            : activeStep > index
                                                                ? "#4caf50"
                                                                : "#e0e0e0",
                                                    color: "white",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    transition: "all 0.3s ease",
                                                }}
                                            >
                                                {getStepIcon(index)}
                                            </Box>
                                        )}
                                        sx={{
                                            "& .MuiStepLabel-label": {
                                                fontSize: { xs: "11px", sm: "14px" },
                                                fontWeight: activeStep === index ? 600 : 400,
                                                color:
                                                    activeStep === index
                                                        ? "#262627ff"
                                                        : activeStep > index
                                                            ? "#4caf50"
                                                            : "#999",
                                            },
                                        }}
                                    >
                                        {label}
                                    </StepLabel>
                                </Step>
                            ))}
                        </Stepper>
                    </Box>

                    {/* Error Alert */}
                    {error && (
                        <Alert
                            severity="error"
                            sx={{
                                mb: 3,
                                borderRadius: 0,
                                "& .MuiAlert-message": {
                                    fontSize: "14px",
                                },
                            }}
                        >
                            {error}
                        </Alert>
                    )}

                    {/* Step Content */}
                    <Box
                        sx={{
                            minHeight: { xs: "300px", sm: "400px" },
                            maxHeight: { xs: "65vh", sm: "70vh" },
                            overflowY: "auto",
                        }}
                    >
                        {renderStepContent(activeStep)}
                    </Box>
                </CardContent>

                {/* Footer */}
                <Box
                    sx={{
                        borderTop: "1px solid #e0e0e0",
                        padding: { xs: 2, sm: 3 },
                        textAlign: "center",
                    }}
                >
                    <Box sx={{ mt: 1 }}>
                        <Button
                            variant="text"
                            size="small"
                            onClick={() => router.push("/LoginPage")}
                            sx={{
                                textTransform: "none",
                                color: "#262627ff",
                                fontSize: "12px",
                                "&:hover": {
                                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                                },
                            }}
                        >
                            ¿Ya tienes cuenta? Inicia sesión
                        </Button>
                    </Box>
                </Box>

                <Footer />
            </Card>
        </Box>
    );
}
