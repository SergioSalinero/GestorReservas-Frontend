import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Switch,
    FormControlLabel,
    Snackbar,
    Alert,
    CircularProgress,
    Chip,
    Paper,
    MenuItem
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { Customer, formatPhoneNumber } from "../components/helpers";
import { useRouter } from "next/navigation";
import { GET_CUSTOMER_BY_ID, POST_EDIT_CUSTOMER, POST_CUSTOMER, POST_DELETE_CUSTOMERS } from "../utils/config";
import { formatMadridDateTime } from "@/app/utils/datetime";

interface Props {
    customer: Customer | null,
    onClose: () => void,
    onCustomerUpdated?: () => Promise<void>,
    storedToken: string,
}

export default function CustomerCard({ customer, onClose, onCustomerUpdated, storedToken }: Props) {
    const [id, setId] = useState(customer?.id || "");
    const [name, setName] = useState(customer?.name || "");
    const [phoneNumber, setPhoneNumber] = useState(customer?.phone_number?.toString() || "");
    const [numWarnings, setNumWarnings] = useState(customer?.num_warnings || 0);
    const [isBlocked, setIsBlocked] = useState(customer?.is_blocked || false);
    const [blockedReason, setBlockedReason] = useState(customer?.blocked_reason || "");
    const [blockedAt, setBlockedAt] = useState(customer?.blocked_at || null);
    const [createdAt, setCreatedAt] = useState(formatMadridDateTime(customer?.created_at, 'DD/MM/YYYY HH:mm'));
    const [updatedAt, setUpdatedAt] = useState(formatMadridDateTime(customer?.updated_at, 'DD/MM/YYYY HH:mm'));
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmCloseDialog, setShowConfirmCloseDialog] = useState(false);
    const [isCustomer, setIsCustomer] = useState(!!customer?.id);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [isSaving, setIsSaving] = useState(false);
    const [showSaveDialog, setShowSaveDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [skippedCustomersFromDeletion, setSkippedCustomersFromDeletion] = useState<Customer[]>([]);
    const [alertMessage, setAlertMessage] = useState("");

    const router = useRouter();

    useEffect(() => {
        const storedToken = localStorage.getItem('accessToken');

        if (!storedToken) {
            router.push('/LoginPage');
            return;
        }
    }, []);

    useEffect(() => {
        const fetchCustomerData = async () => {
            try {
                const response = await fetch(`${GET_CUSTOMER_BY_ID}?id=${customer?.id}`, {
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
                    const customerData = data.customersData;

                    setId(customerData.id);
                    setName(customerData.name);
                    setPhoneNumber(customerData.phone_number?.toString() || "");
                    setNumWarnings(customerData.num_warnings || 0);
                    setIsBlocked(customerData.is_blocked || false);
                    setBlockedReason(customerData.blocked_reason || "");
                    setBlockedAt(customerData.blocked_at || null);
                    setCreatedAt(formatMadridDateTime(customerData.created_at, 'DD/MM/YYYY HH:mm'));
                    setUpdatedAt(formatMadridDateTime(customerData.updated_at, 'DD/MM/YYYY HH:mm'));

                    customer!.name = customerData.name;
                    customer!.phone_number = customerData.phone_number;
                    customer!.num_warnings = customerData.num_warnings;
                    customer!.is_blocked = customerData.is_blocked;
                    customer!.blocked_reason = customerData.blocked_reason;
                    customer!.blocked_at = customerData.blocked_at;
                    customer!.created_at = customerData.created_at;
                    customer!.updated_at = customerData.updated_at;

                    setHasChanges(false);
                }

            } catch (error) {
                console.error("Error fetching customer:", error);
                setShowErrorAlert(true);
            }
        }

        if (customer?.name == "") {
            fetchCustomerData();
        }
    }, [customer]);

    const saveCustomer = async () => {
        setIsSaving(true);

        try {
            const response = await fetch(isCustomer ? POST_EDIT_CUSTOMER : POST_CUSTOMER, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    customerData: {
                        id: id,
                        name: name,
                        phone_number: phoneNumber,
                        num_warnings: numWarnings,
                        is_blocked: isBlocked,
                        blocked_reason: blockedReason,
                        blocked_at: blockedAt,
                        created_at: createdAt,
                        updated_at: updatedAt,
                    }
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
                        2001: 'phoneNumber',
                    };

                    if (data.code != 2000) {
                        const field = errorCodeToField[data.code];
                        if (field) {
                            fieldErrors[field] = data.error;
                        }
                    }
                    setErrors(fieldErrors);
                    setIsSaving(false);
                    setShowErrorAlert(true);
                } else {
                    setAlertMessage('Cliente guardado con éxito');
                    setShowSuccessAlert(true);
                    setHasChanges(false);
                    //setIsSaving(false);
                    setErrors({});

                    await onCustomerUpdated?.();

                    onClose();
                }
            }
        } catch (error) {
            console.error('Error guardando cliente:', error);
            setShowErrorAlert(true);
            setIsSaving(false);
        }
    };

    // Función para eliminar el cliente
    const handleDeleteCustomer = async () => {
        if (!id) return;
        setIsDeleting(true);
        setShowDeleteDialog(false);

        try {
            // Crear array con el ID del cliente a eliminar
            const customerData = [customer];

            const response = await fetch(POST_DELETE_CUSTOMERS, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ customerData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    const data = await response.json();

                    setIsDeleting(false);
                    setSkippedCustomersFromDeletion(data.skipped || []);

                    return;
                }

                setAlertMessage('Cliente eliminado con éxito');
                setShowSuccessAlert(true);

                if (onCustomerUpdated) {
                    await onCustomerUpdated();
                }

                onClose();
            }
        } catch (error) {
            console.error('Error eliminando cliente:', error);
            setShowErrorAlert(true);
            setIsDeleting(false);
        }
    };

    const handleClose = () => {
        if (hasChanges) {
            setShowConfirmCloseDialog(true);
        } else {
            onClose();
        }
    };

    return (
        <Box
            sx={{
                backgroundColor: 'white',
                width: '100%',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                height: { xs: '92dvh', sm: '94dvh', md: '100%' },
                maxHeight: { xs: '92dvh', sm: '94dvh', md: '100%' },
                overflow: 'hidden',
            }}
        >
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
                {/* Layout principal para pantallas medianas y grandes */}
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
                            onClick={() => {
                                if (hasChanges) {
                                    setShowConfirmCloseDialog(true);
                                } else {
                                    onClose();
                                }
                            }}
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
                                justifyContent: 'center'
                            }}
                        >
                            <ArrowBack sx={{ fontSize: 20 }} />
                        </Button>

                        <Typography
                            variant="h6"
                            sx={{
                                fontSize: { md: '35px', lg: '35px', xs: '35px' },
                                fontFamily: 'Calibri, sans-serif',
                                fontWeight: 'light',
                            }}
                        >
                            {isCustomer ? "Ficha de cliente" : "Nuevo cliente"}
                        </Typography>
                    </Box>

                    <Box display="flex" gap={1}>
                        <Button
                            variant="outlined"
                            disabled={!isCustomer}
                            onClick={() => setShowDeleteDialog(true)}
                            sx={{
                                height: '40px',
                                minWidth: '120px',
                                borderColor: isCustomer ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isCustomer ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isCustomer ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: '14px',
                                '&:hover': {
                                    backgroundColor: isCustomer ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            Eliminar cliente
                        </Button>

                        <Button
                            variant="outlined"
                            onClick={saveCustomer}
                            disabled={isSaving || !hasChanges}
                            sx={{
                                height: '40px',
                                minWidth: '80px',
                                borderColor: '#363636ff',
                                backgroundColor: 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: 'black',
                                fontSize: '14px',
                                '&:hover': {
                                    backgroundColor: '#e1e1e1ff',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    borderColor: 'rgba(0, 0, 0, 0.26)',
                                },
                            }}
                        >
                            {isSaving ? <CircularProgress size={20} /> : 'Guardar'}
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
                            onClick={() => {
                                if (hasChanges) {
                                    setShowConfirmCloseDialog(true);
                                } else {
                                    onClose();
                                }
                            }}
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
                            {isCustomer ? "Ficha de cliente" : "Nuevo cliente"}
                        </Typography>
                    </Box>

                    {/* Segunda fila: botones de acción en diseño responsivo */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: { xs: 1, sm: 1 },
                            alignItems: 'stretch'
                        }}
                    >
                        <Button
                            variant="outlined"
                            disabled={!isCustomer}
                            onClick={() => setShowDeleteDialog(true)}
                            sx={{
                                height: { xs: '32px', sm: '36px' },
                                flex: { xs: 1, sm: 'none' },
                                minWidth: { sm: '120px' },
                                borderColor: isCustomer ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                backgroundColor: isCustomer ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
                                textTransform: 'none',
                                borderRadius: 0,
                                color: isCustomer ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                                fontSize: { xs: '12px', sm: '14px' },
                                '&:hover': {
                                    backgroundColor: isCustomer ? 'rgba(211, 47, 47, 0.2)' : '#f0f0f0',
                                },
                                '&:disabled': {
                                    color: 'rgba(0, 0, 0, 0.26)',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            {isDeleting ? (
                                <CircularProgress size={16} />
                            ) : (
                                'Eliminar cliente'
                            )}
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
                                onClick={saveCustomer}
                                disabled={isSaving || !hasChanges}
                                sx={{
                                    height: { xs: '32px', sm: '36px' },
                                    flex: 1,
                                    minWidth: { sm: '80px' },
                                    borderColor: '#363636ff',
                                    backgroundColor: 'transparent',
                                    textTransform: 'none',
                                    borderRadius: 0,
                                    color: 'black',
                                    fontSize: { xs: '12px', sm: '14px' },
                                    '&:hover': {
                                        backgroundColor: '#e1e1e1ff',
                                    },
                                    '&:disabled': {
                                        color: 'rgba(0, 0, 0, 0.26)',
                                        borderColor: 'rgba(0, 0, 0, 0.26)',
                                    },
                                }}
                            >
                                {isSaving ? <CircularProgress size={16} /> : 'Guardar'}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Box>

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
                    {/* Primera fila */}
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
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                ID:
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
                                disabled
                                variant="outlined"
                                value={id || "Sin asignar"}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    backgroundColor: '#e9e9e9ff',
                                    '& .MuiOutlinedInput-root': {
                                        height: '35px',
                                        '& fieldset': {
                                            borderWidth: '1px',
                                            borderRadius: 0,
                                            borderColor: 'black',
                                        }
                                    },
                                }}
                            />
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
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Estado:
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
                                variant="outlined"
                                value={isBlocked ? "blocked" : "active"}
                                onChange={(e) => {
                                    setHasChanges(true);
                                    setIsBlocked(e.target.value === "blocked")
                                }}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    '& .MuiOutlinedInput-root': {
                                        height: '35px',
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
                            >
                                <MenuItem value="active">Activo</MenuItem>
                                <MenuItem value="blocked">Bloqueado</MenuItem>
                            </TextField>
                        </Box>
                    </Box>

                    {/* Segunda fila */}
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
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Nombre:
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
                                variant="outlined"
                                value={name}
                                onChange={(e) => {
                                    setHasChanges(true);
                                    setName(e.target.value)
                                }}
                                placeholder="Nombre completo del cliente"
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    '& .MuiOutlinedInput-root': {
                                        height: '35px',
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

                        <Box
                            display="flex"
                            flexDirection={{ xs: 'column', md: 'row' }}
                            alignItems={{ xs: 'flex-start', md: 'center' }}
                            gap={{ xs: 0.5, md: 1 }}
                            width={{ xs: '100%', md: '50%' }}
                        >
                            <Typography
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Teléfono:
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
                                    variant="outlined"
                                    type="number"
                                    value={phoneNumber}
                                    error={!!errors.phoneNumber}
                                    onChange={(e) => {
                                        setHasChanges(true);
                                        const value = e.target.value.replace(/\D/g, '');
                                        setPhoneNumber(value);
                                        /*if (value.length <= 9) {
                                            setPhoneNumber(value);
                                        }*/
                                    }}
                                    placeholder="Solo número (sin +34)"
                                    inputProps={{
                                        maxLength: 9,
                                        pattern: '[0-9]*',
                                        inputMode: 'numeric'
                                    }}
                                    sx={{
                                        width: { xs: '100%', md: '200px' },
                                        '& .MuiOutlinedInput-root': {
                                            height: '35px',
                                            '& fieldset': {
                                                borderWidth: '1px',
                                                borderRadius: 0,
                                                borderColor: errors.phoneNumber ? '#d32f2f' : 'black',
                                            },
                                            '&:hover fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.phoneNumber ? '#d32f2f' : 'black',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderWidth: '2px',
                                                borderColor: errors.phoneNumber ? '#d32f2f' : 'black',
                                            },
                                        },
                                    }}
                                />
                                {errors.phoneNumber && (
                                    <Typography
                                        variant="caption"
                                        sx={{ color: '#d32f2f', fontSize: '12px', display: 'block', mt: 0.5 }}
                                    >
                                        {errors.phoneNumber}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    </Box>

                    {/* Tercera fila */}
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
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Nº Avisos:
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
                                variant="outlined"
                                type="number"
                                value={numWarnings}
                                onChange={(e) => {
                                    setHasChanges(true);
                                    setNumWarnings(Math.max(0, parseInt(e.target.value) || 0))
                                }}
                                inputProps={{
                                    min: 0
                                }}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    '& .MuiOutlinedInput-root': {
                                        height: '35px',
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

                        <Box
                            display="flex"
                            flexDirection={{ xs: 'column', md: 'row' }}
                            alignItems={{ xs: 'flex-start', md: 'center' }}
                            gap={{ xs: 0.5, md: 1 }}
                            width={{ xs: '100%', md: '50%' }}
                        >
                            <Typography
                                sx={{
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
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
                                }}
                            />
                            <TextField
                                variant="outlined"
                                value={blockedReason}
                                onChange={(e) => {
                                    setHasChanges(true);
                                    setBlockedReason(e.target.value)
                                }}
                                placeholder="Motivo del bloqueo"
                                multiline
                                rows={2}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    '& .MuiOutlinedInput-root': {
                                        minHeight: { xs: '60px', sm: '60px' },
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

                    {/* Cuarta fila - Información del sistema */}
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
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Creado:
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
                                disabled
                                variant="outlined"
                                value={createdAt}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    backgroundColor: '#e9e9e9ff',
                                    '& .MuiOutlinedInput-root': {
                                        height: '35px',
                                        '& fieldset': {
                                            borderWidth: '1px',
                                            borderRadius: 0,
                                            borderColor: 'black',
                                        }
                                    },
                                }}
                            />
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
                                    fontSize: { xs: '13px', sm: '14px', md: '16px' },
                                    minWidth: { md: 'auto' }
                                }}
                            >
                                Actualizado:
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
                                disabled
                                variant="outlined"
                                value={updatedAt}
                                sx={{
                                    width: { xs: '100%', md: '200px' },
                                    backgroundColor: '#e9e9e9ff',
                                    '& .MuiOutlinedInput-root': {
                                        height: '35px',
                                        '& fieldset': {
                                            borderWidth: '1px',
                                            borderRadius: 0,
                                            borderColor: 'black',
                                        }
                                    },
                                }}
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>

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

            <Dialog
                open={showSaveDialog}
                onClose={() => setShowSaveDialog(false)}
                maxWidth="sm"
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        margin: { xs: 1, sm: 2 },
                        width: { xs: 'calc(100% - 16px)', sm: '100%' },
                        borderRadius: 0,
                    }
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    Mensaje:
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ mt: 1, mb: 2 }}>
                        El cliente ha sido guardado correctamente.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setShowSaveDialog(false)}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        Aceptar
                    </Button>
                </DialogActions>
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
                        ¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleDeleteCustomer}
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
                open={skippedCustomersFromDeletion.length > 0}
                onClose={() => setSkippedCustomersFromDeletion([])}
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
                        No se puede eliminar el cliente debido a que tiene reservas confirmadas.
                    </Typography>
                    {/* Lista de clientes NO eliminados */}
                    {skippedCustomersFromDeletion.length > 0 && (
                        <>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
                                Clientes no eliminados:
                            </Typography>

                            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                                {skippedCustomersFromDeletion.map((customer, index) => (
                                    <li key={index}>
                                        <Typography>{customer.name}</Typography>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={() => setSkippedCustomersFromDeletion([])}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        Aceptar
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
        </Box>
    );
}
