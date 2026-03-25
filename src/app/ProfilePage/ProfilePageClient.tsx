"use client";

import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Typography,
    TextField,
    Switch,
    FormControlLabel,
    Grid,
    Paper,
    Divider,
    Alert,
    Snackbar,
    CircularProgress,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import ArrowBack from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import Footer from "@/app/components/Footer";
import { Company } from '@/app/components/helpers';
import { GET_LOCAL_DATA, POST_LOCAL_DATA } from '@/app/utils/config';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { formatMadridDateTime } from '@/app/utils/datetime';

export default function ProfilePageClient() {
    const [userProfile, setUserProfile] = useState<Company>({
        username: '',
        name: '',
        password: '',
        confirmPassword: '',
        phone_number: '',
        address: '',
        num_employees: 0,
        is_service_active: true,
        created_at: '',
        updated_at: ''
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);

    const router = useRouter();

    dayjs.locale('es');

    // Carga de datos del perfil
    useEffect(() => {
        const loadUserProfile = async () => {
            try {
                const storedToken = localStorage.getItem('accessToken');

                if (!storedToken) {
                    router.push('/LoginPage');
                    return;
                }

                const response = await fetch(GET_LOCAL_DATA, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${storedToken}`,
                    },
                    cache: "no-store"
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        throw new Error('Error loading profile');
                    }

                    const data = await response.json();
                    setUserProfile(data.localData);
                }
            } catch (error) {
                console.error('Error loading profile:', error);
                setShowErrorAlert(true);
            } finally {
                setIsLoading(false);
            }
        };

        loadUserProfile();
    }, [router]);

    // Validación de campos
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!userProfile.name.trim()) {
            newErrors.name = 'El nombre es obligatorio';
        }

        if (!userProfile.phone_number.trim()) {
            newErrors.phone_number = 'El teléfono es obligatorio';
        } else if (!/^\d{9}$/.test(userProfile.phone_number.replace(/\s/g, ''))) {
            newErrors.phone_number = 'El teléfono debe tener 9 dígitos';
        }

        if (!userProfile.address.trim()) {
            newErrors.address = 'La dirección es obligatoria';
        }

        if (userProfile.num_employees < 1) {
            newErrors.num_employees = 'Debe tener al menos 1 empleado';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Manejar cambios en los campos
    const handleInputChange = (field: keyof Company, value: string | number | boolean) => {
        setUserProfile(prev => ({
            ...prev,
            [field]: value
        }));

        // Limpiar error del campo específico
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    // Guardar cambios
    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }

        setIsSaving(true);

        try {
            const storedToken = localStorage.getItem('accessToken');

            if (!storedToken) {
                router.push('/LoginPage');
                return;
            }

            const response = await fetch(POST_LOCAL_DATA, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${storedToken}`,
                },
                cache: "no-store",
                body: JSON.stringify({
                    localData: {
                        name: userProfile.name,
                        phone_number: userProfile.phone_number,
                        address: userProfile.address,
                        num_employees: userProfile.num_employees,
                        is_service_active: userProfile.is_service_active
                    }
                })
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    throw new Error('Error saving profile');
                }

                // Actualizar fecha de modificación
                const updatedProfile = {
                    ...userProfile,
                    updated_at: new Date().toISOString()
                };

                setUserProfile(updatedProfile);
                setShowSuccessAlert(true);
            }
        } catch (error) {
            console.error('Error saving profile:', error);
            setShowErrorAlert(true);
        } finally {
            setIsSaving(false);
        }
    };

    // Cerrar sesión
    const handleLogout = () => {
        // Eliminar el token del localStorage
        localStorage.removeItem('accessToken');

        // Redirigir a la página de login
        router.push('/LoginPage');
    };

    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '60vh'
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                padding: {
                    xs: '4px 4px 8px 4px',
                    sm: '8px 12px 16px 12px',
                    md: '12px 20px 20px 20px',
                },
                overflowX: "hidden",
                width: "100%",
                boxSizing: "border-box",
                minHeight: { xs: 'calc(100vh - 120px)', sm: 'auto' },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    backgroundColor: 'white',
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    gap: { xs: 1, sm: 1.5, md: 0 },
                    alignItems: { xs: 'stretch', md: 'center' },
                    justifyContent: 'space-between',
                    p: { xs: 1, sm: 1.5, md: 2 },
                    mb: { xs: 1, sm: 2 },
                    "&:hover": {
                        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
                    },
                }}
            >
                <Box display="flex" alignItems="center" gap={2}>
                    {/*<Button
                        variant="outlined"
                        onClick={() => router.back()}
                        sx={{
                            height: { xs: '32px', sm: '36px' },
                            width: { xs: '32px', sm: '36px' },
                            minWidth: { xs: '32px', sm: '36px' },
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
                        <ArrowBack sx={{ fontSize: { xs: 14, sm: 16, md: 20 } }} />
                    </Button>*/}

                    <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="h4" component="h1" sx={{ fontSize: '40px', fontWeight: 'light', fontFamily: 'Calibri, sans-serif', mb: 1 }}>
                            Mi Perfil
                        </Typography>
                    </Box>
                </Box>

                <Button
                    variant="outlined"
                    onClick={handleSave}
                    disabled={isSaving}
                    startIcon={isSaving ? <CircularProgress size={20} /> : ''}
                    sx={{
                        borderColor: '#333333',
                        color: '#333333',
                        borderRadius: 0,
                        textTransform: 'none',
                        fontSize: { xs: '12px', sm: '14px' },
                        minHeight: { xs: '32px', sm: '36px', md: '40px' },
                        px: { xs: 2, sm: 3 },
                        '&:hover': {
                            borderColor: '#333333',
                            backgroundColor: '#f5f5f5',
                        },
                        '&:disabled': {
                            borderColor: '#ccc',
                            color: '#ccc',
                        }
                    }}
                >
                    {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
            </Box>

            {/* Formulario */}
            <Paper
                sx={{
                    p: { xs: 2, sm: 3, md: 4 },
                    borderRadius: 0,
                    boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
                    "&:hover": {
                        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)"
                    }
                }}
            >
                <Grid container spacing={3}>
                    {/* Información básica */}
                    <Grid size={12}>
                        <Typography variant="h5" sx={{ fontSize: '22px', fontWeight: '600', fontFamily: 'Calibri, sans-serif', mb: 1, borderBottom: '1px solid #000' }}>
                            Información de la empresa
                        </Typography>
                    </Grid>

                    {/* Username (solo lectura) */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Nombre de usuario"
                            value={userProfile.username}
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                    '&.Mui-focused': {
                                        color: '#333333',
                                    },
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: 0,
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333',
                                    },
                                }
                            }}
                            helperText="Este campo no se puede modificar"
                        />
                    </Grid>

                    {/* Name */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Nombre del negocio"
                            value={userProfile.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            fullWidth
                            error={!!errors.name}
                            helperText={errors.name}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                    '&.Mui-focused': {
                                        color: '#333333',
                                    },
                                },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 0,
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333'
                                    },
                                }
                            }}
                        />
                    </Grid>

                    {/* Phone */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Teléfono"
                            value={userProfile.phone_number}
                            onChange={(e) => handleInputChange('phone_number', e.target.value)}
                            fullWidth
                            error={!!errors.phone_number}
                            helperText={errors.phone_number}
                            placeholder="Sin prefijo (+34), solo número"
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                    '&.Mui-focused': {
                                        color: '#333333',
                                    },
                                },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 0,
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333'
                                    },
                                }
                            }}
                        />
                    </Grid>

                    {/* Employees */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Número de empleados"
                            type="number"
                            
                            value={userProfile.num_employees}
                            onChange={(e) => handleInputChange('num_employees', parseInt(e.target.value) || 0)}
                            fullWidth
                            inputProps={{ min: 1, readOnly: true, }}
                            error={!!errors.num_employees}
                            helperText={errors.num_employees}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                    '&.Mui-focused': {
                                        color: '#333333',
                                    },
                                },
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: 0,
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333'
                                    },
                                }
                            }}
                        />
                    </Grid>

                    {/* Address */}
                    <Grid size={12}>
                        <TextField
                            label="Dirección"
                            value={userProfile.address}
                            onChange={(e) => handleInputChange('address', e.target.value)}
                            fullWidth
                            multiline
                            rows={2}
                            error={!!errors.address}
                            helperText={errors.address}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                    '&.Mui-focused': {
                                        color: '#333333',
                                    },
                                },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 0,
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333'
                                    },
                                }
                            }}
                        />
                    </Grid>
                    {/* Botón de cerrar sesión */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Button
                            variant="outlined"
                            onClick={handleLogout}
                            fullWidth
                            sx={{
                                backgroundColor: '#d32f2f',
                                borderColor: '#d32f2f',
                                color: 'white',
                                borderRadius: 0,
                                textTransform: 'none',
                                fontSize: { xs: '14px', sm: '16px' },
                                fontWeight: 'bold',
                                minHeight: { xs: '40px', sm: '45px' },
                                mt: 3,
                                mb: 1,
                                '&:hover': {
                                    borderColor: '#e36767ff',
                                    backgroundColor: '#e36767ff',
                                }
                            }}
                        >
                            Cerrar Sesión
                        </Button>
                    </Grid>

                    {/* Configuración */}
                    {/*<Grid size={12}>
                        <Typography variant="h5" sx={{ fontSize: '22px', fontWeight: '600', fontFamily: 'Calibri, sans-serif', mb: 1, borderBottom: '1px solid #000' }}>
                            Configuración
                        </Typography>
                    </Grid>*/}

                    {/* Service Active */}
                    {/*<Grid size={12}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={userProfile.is_service_active}
                                    onChange={(e) => handleInputChange('is_service_active', e.target.checked)}
                                    sx={{
                                        '& .MuiSwitch-switchBase.Mui-checked': {
                                            color: '#333333',
                                        },
                                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                            backgroundColor: '#333333',
                                        },
                                    }}
                                />
                            }
                            label="Servicio activo"
                            sx={{
                                '& .MuiFormControlLabel-label': {
                                    fontSize: '16px',
                                    color: '#333333'
                                }
                            }}
                        />
                    </Grid>*/}

                    {/* Información de fechas */}
                    <Grid size={12}>
                        <Typography variant="h5" sx={{ fontSize: '22px', fontWeight: '600', fontFamily: 'Calibri, sans-serif', mb: 1, borderBottom: '1px solid #000' }}>
                            Información del Sistema
                        </Typography>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Fecha de creación"
                            value={formatMadridDateTime(userProfile.created_at, 'DD/MM/YYYY HH:mm')}
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 0,
                                    backgroundColor: '#f8f9fa',
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333',
                                    },
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Última actualización"
                            value={formatMadridDateTime(userProfile.updated_at, 'DD/MM/YYYY HH:mm')}
                            fullWidth
                            InputProps={{
                                readOnly: true,
                            }}
                            sx={{
                                '& .MuiInputLabel-root': {
                                    color: '#333333',
                                },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 0,
                                    backgroundColor: '#f8f9fa',
                                    '& fieldset': {
                                        borderColor: '#d0d0d0',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#999',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#333333',
                                    },
                                }
                            }}
                        />
                    </Grid>
                </Grid>
            </Paper>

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
                    Perfil actualizado correctamente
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
                    Error al procesar la solicitud
                </Alert>
            </Snackbar>

            <Footer />
        </Box>
    );
}
