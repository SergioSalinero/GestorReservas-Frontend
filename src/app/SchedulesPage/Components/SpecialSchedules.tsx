import React, { useState, useEffect, useRef } from "react";
import {
    Typography,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Paper,
    Button,
    Box,
    Checkbox,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    FormControl,
    Select,
    TextField
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { useRouter } from 'next/navigation';
import { GET_SPECIAL_SCHEDULES, POST_DELETE_SPECIAL_SCHEDULE } from "@/app/utils/config";
import { type SpecialSchedules } from "@/app/components/helpers";
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import SpecialSchedulesCard from './SpecialSchedulesCard';

interface Props {
    specialSchedules: SpecialSchedules[];
    storedToken: string | null;
}

export default function SpecialSchedules({
    specialSchedules,
    storedToken
}: Props) {
    const [editedSpecialSchedules, setEditedSpecialSchedules] = useState<SpecialSchedules[]>([]);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<SpecialSchedules | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Estados para selección múltiple
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [showDeleteSuccessDialog, setShowDeleteSuccessDialog] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");
    const [searchField, setSearchField] = useState<"all" | "date" | "morning_opening_time" | "morning_closing_time" | "afternoon_opening_time" | "afternoon_closing_time" | "is_closed">("all");
    const searchInputRef = useRef<HTMLInputElement>(null);

    dayjs.locale('es');

    const router = useRouter();

    // Limpiar selecciones cuando cambie la búsqueda
    useEffect(() => {
        setSelectedIds([]);
    }, [searchQuery, searchField]);

    useEffect(() => {
        setEditedSpecialSchedules(specialSchedules);
    }, [specialSchedules]);

    const validateSpecialSchedules = (): string | null => {
        for (const h of editedSpecialSchedules) {
            const mo = h.morning_opening_time;
            const mc = h.morning_closing_time;
            const ao = h.afternoon_opening_time;
            const ac = h.afternoon_closing_time;

            if (mc && !mo) return "No puedes establecer un cierre por la mañana sin apertura.";
            if (!mc && mo) return "No puedes establecer una apertura por la mañana sin cierre.";
            if (ac && !ao) return "No puedes establecer un cierre por la tarde sin apertura.";
            if (!ac && ao) return "No puedes establecer una apertura por la tarde sin cierre.";

            if (mo && mc && mo >= mc) return "El cierre por la mañana debe ser posterior a la apertura.";
            if (ao && ac && ao >= ac) return "El cierre por la tarde debe ser posterior a la apertura.";

            // Validar que la fecha sea válida
            if (!dayjs(h.date).isValid()) return "Una de las fechas no es válida.";
        }

        // Validar fechas duplicadas
        const dates = editedSpecialSchedules.map(h => h.date);
        const uniqueDates = new Set(dates);
        if (dates.length !== uniqueDates.size) {
            return "No puede haber fechas duplicadas en los horarios especiales.";
        }

        return null;
    };

    const handleSave = () => {
        const validationError = validateSpecialSchedules();
        if (validationError) {
            setErrorMessage(validationError);
            return;
        }
        setErrorMessage(null);
    };

    const handleAdd = () => {
        setEditingSchedule(null);
        setIsEditing(false);
        setErrorMessage(null);
        setDialogOpen(true);
    };

    const handleEdit = (schedule: SpecialSchedules) => {
        setEditingSchedule({ ...schedule });
        setIsEditing(true);
        setErrorMessage(null);
        setDialogOpen(true);
    };

    const handleDelete = (id: number) => {
        setEditedSpecialSchedules(prev => prev.filter(s => s.id !== id));
    };

    // Funciones de selección múltiple
    const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            const allVisibleIds = filteredSpecialSchedules.map(schedule => schedule.id);
            setSelectedIds(allVisibleIds);
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: number) => {
        const currentIndex = selectedIds.indexOf(id);
        const newSelected = [...selectedIds];

        if (currentIndex === -1) {
            newSelected.push(id);
        } else {
            newSelected.splice(currentIndex, 1);
        }

        setSelectedIds(newSelected);
    };

    const isSelected = (id: number) => selectedIds.indexOf(id) !== -1;

    const confirmMultipleDelete = async () => {
        if (selectedIds.length === 0) return;

        const selectedSchedules = editedSpecialSchedules.filter(res => selectedIds.includes(res.id));

        const specialSchedulesData = selectedSchedules.map(specialSchedule => ({
            id: specialSchedule.id,
        }));


        try {
            const response = await fetch(POST_DELETE_SPECIAL_SCHEDULE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({ specialSchedulesData }),
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    setShowDeleteDialog(false);
                    return;
                }

                setShowDeleteSuccessDialog(true);

                await refreshSpecialSchedules?.();

                setSelectedIds([]);
            }
        } catch (error) {
            setShowDeleteDialog(false);
        }
    };

    const handleMultipleDelete = () => {
        setShowDeleteDialog(true);
    };

    const handleDialogSave = (schedule: SpecialSchedules) => {
        if (isEditing) {
            setEditedSpecialSchedules(prev =>
                prev.map(s => s.id === editingSchedule?.id ? schedule : s)
            );
        } else {
            // Asegurar ID único para nuevos horarios
            const newSchedule = {
                ...schedule,
                id: Math.max(...editedSpecialSchedules.map(s => s.id), 0) + 1
            };
            setEditedSpecialSchedules(prev => [...prev, newSchedule]);
        }
        setDialogOpen(false);
        setEditingSchedule(null);
        setErrorMessage(null);
    };

    const handleDialogCancel = () => {
        setDialogOpen(false);
        setEditingSchedule(null);
    };

    // Obtener las fechas existentes para validación
    const getExistingDates = () => {
        return editedSpecialSchedules
            .filter(s => !isEditing || s.id !== editingSchedule?.id)
            .map(s => s.date);
    };

    // Función para filtrar horarios especiales
    const filteredSpecialSchedules = editedSpecialSchedules.filter(schedule => {
        if (!searchQuery.trim()) return true;

        const query = searchQuery.toLowerCase().trim();

        switch (searchField) {
            case "all":
                return (
                    dayjs(schedule.date).format('DD-MM-YYYY').toLowerCase().includes(query) ||
                    (schedule.morning_opening_time && schedule.morning_opening_time.toLowerCase().includes(query)) ||
                    (schedule.morning_closing_time && schedule.morning_closing_time.toLowerCase().includes(query)) ||
                    (schedule.afternoon_opening_time && schedule.afternoon_opening_time.toLowerCase().includes(query)) ||
                    (schedule.afternoon_closing_time && schedule.afternoon_closing_time.toLowerCase().includes(query)) ||
                    (schedule.is_closed ? 'cerrado' : 'abierto').includes(query)
                );
            case "date":
                return dayjs(schedule.date).format('DD-MM-YYYY').toLowerCase().includes(query);
            case "morning_opening_time":
                return schedule.morning_opening_time && schedule.morning_opening_time.toLowerCase().includes(query);
            case "morning_closing_time":
                return schedule.morning_closing_time && schedule.morning_closing_time.toLowerCase().includes(query);
            case "afternoon_opening_time":
                return schedule.afternoon_opening_time && schedule.afternoon_opening_time.toLowerCase().includes(query);
            case "afternoon_closing_time":
                return schedule.afternoon_closing_time && schedule.afternoon_closing_time.toLowerCase().includes(query);
            case "is_closed":
                const status = schedule.is_closed ? 'cerrado' : 'abierto';
                return status.includes(query);
            default:
                return true;
        }
    });

    const refreshSpecialSchedules = async () => {
        const specialSchedulesResponse = await fetch(GET_SPECIAL_SCHEDULES, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${storedToken}`,
            },
            cache: "no-store"
        });

        if (specialSchedulesResponse.status === 401) {
            router.push('/LoginPage');
            return;
        }
        else {
            if (specialSchedulesResponse.ok) {
                const json = await specialSchedulesResponse.json();
                const fetched: SpecialSchedules[] = json.specialSchedulesData;
                setEditedSpecialSchedules(fetched);
                specialSchedules = fetched;
            }
        }
    }

    // Calcular estados de selección basados en elementos filtrados
    const visibleIds = filteredSpecialSchedules.map(s => s.id);
    const selectedVisibleIds = selectedIds.filter(id => visibleIds.includes(id));
    const isAllSelected = filteredSpecialSchedules.length > 0 && selectedVisibleIds.length === filteredSpecialSchedules.length;
    const isIndeterminate = selectedVisibleIds.length > 0 && selectedVisibleIds.length < filteredSpecialSchedules.length;

    return (
        <Box sx={{ overflowX: 'auto' }}>

            <Box
                sx={{
                    backgroundColor: 'white',
                    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    gap: { xs: 1, sm: 1.5, md: 0 },
                    alignItems: { xs: 'stretch', md: 'center' },
                    justifyContent: 'space-between',
                    p: { xs: 1, sm: 1.5, md: 0 },
                    "&:hover": {
                        boxShadow: "0 8px 25px rgba(0, 0, 0, 0.1)",
                    },
                }}
            >
                {/* Botones para escritorio */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: 0,
                        width: 'auto',
                    }}
                >
                    <Button
                        onClick={handleAdd}
                        sx={{
                            backgroundColor: 'transparent',
                            color: 'black',
                            borderRadius: 0,
                            textTransform: 'none',
                            minHeight: '40px',
                            fontSize: '14px',
                            px: 1.5,
                            py: 1,
                            minWidth: 'auto',
                            '&:hover': {
                                backgroundColor: '#e6e9eeff',
                            }
                        }}
                        startIcon={<AddIcon />}
                    >
                        Nuevo
                    </Button>

                    <Button
                        sx={{
                            backgroundColor: 'transparent',
                            color: 'black',
                            borderRadius: 0,
                            textTransform: 'none',
                            minHeight: '40px',
                            fontSize: '14px',
                            px: 1.5,
                            py: 1,
                            minWidth: 'auto',
                            '&:hover': {
                                backgroundColor: '#e6e9eeff',
                            },
                            '&:disabled': {
                                color: 'rgba(0, 0, 0, 0.26)',
                                backgroundColor: 'transparent',
                            }
                        }}
                        startIcon={<EditIcon />}
                        onClick={() => {
                            if (selectedIds.length === 1) {
                                const scheduleToEdit = editedSpecialSchedules.find(s => s.id === selectedIds[0]);
                                if (scheduleToEdit) {
                                    handleEdit(scheduleToEdit);
                                }
                            }
                        }}
                        disabled={selectedIds.length !== 1}
                    >
                        Editar {selectedIds.length === 1 ? `(${selectedIds.length})` : ''}
                    </Button>

                    <Button
                        sx={{
                            backgroundColor: 'transparent',
                            color: selectedIds.length > 0 ? '#d32f2f' : 'rgba(0, 0, 0, 0.5)',
                            borderRadius: 0,
                            textTransform: 'none',
                            minHeight: '40px',
                            fontSize: '14px',
                            px: 1.5,
                            py: 1,
                            minWidth: 'auto',
                            '&:hover': {
                                backgroundColor: '#e6e9eeff',
                            },
                            '&:disabled': {
                                color: 'rgba(0, 0, 0, 0.26)',
                                backgroundColor: 'transparent',
                            }
                        }}
                        startIcon={<DeleteIcon />}
                        onClick={handleMultipleDelete}
                        disabled={selectedIds.length === 0}
                    >
                        Eliminar {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
                    </Button>
                </Box>

                {/* Campo de búsqueda */}
                <Box
                    sx={{
                        display: 'flex',
                        gap: 1,
                        width: { xs: '100%', sm: '500px', md: '300px' },
                        order: { xs: 1, md: 1 },
                        ml: { xs: 0, md: 'auto' },
                        mr: { xs: 0, md: 1 },
                    }}
                >
                    <FormControl
                        size="small"
                        sx={{
                            minWidth: { xs: '100px', sm: '120px' },
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 0,
                                backgroundColor: '#fafafa',
                                height: { xs: '36px', sm: '30px' },
                                '& fieldset': {
                                    border: '1px solid #ddd'
                                },
                                '&:hover fieldset': {
                                    border: '1px solid #999',
                                },
                                '&.Mui-focused fieldset': {
                                    border: '1.5px solid #000'
                                },
                            }
                        }}
                    >
                        <Select
                            value={searchField}
                            onChange={(e) => setSearchField(e.target.value as typeof searchField)}
                            displayEmpty
                            sx={{
                                fontSize: { xs: '11px', sm: '12px' },
                            }}
                        >
                            <MenuItem value="all">Todos</MenuItem>
                            <MenuItem value="date">Fecha</MenuItem>
                            <MenuItem value="morning_opening_time">Apertura mañana</MenuItem>
                            <MenuItem value="morning_closing_time">Cierre mañana</MenuItem>
                            <MenuItem value="afternoon_opening_time">Apertura tarde</MenuItem>
                            <MenuItem value="afternoon_closing_time">Cierre tarde</MenuItem>
                            <MenuItem value="is_closed">Estado</MenuItem>
                        </Select>
                    </FormControl>

                    <TextField
                        placeholder={
                            searchField === "all" ? "Buscar horarios..." :
                                searchField === "date" ? "Buscar por fecha (DD-MM-YYYY)..." :
                                    searchField === "morning_opening_time" ? "Buscar por apertura mañana (HH:MM)..." :
                                        searchField === "morning_closing_time" ? "Buscar por cierre mañana (HH:MM)..." :
                                            searchField === "afternoon_opening_time" ? "Buscar por apertura tarde (HH:MM)..." :
                                                searchField === "afternoon_closing_time" ? "Buscar por cierre tarde (HH:MM)..." :
                                                    searchField === "is_closed" ? "Buscar por estado (abierto/cerrado)..." :
                                                        "Buscar horarios especiales..."
                        }
                        variant="outlined"
                        size="small"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        fullWidth
                        inputRef={searchInputRef}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                height: { xs: '36px', sm: '30px' },
                                borderRadius: 0,
                                border: '1px solid #000',
                                backgroundColor: '#fafafa',
                                transition: 'all 0.2s ease',
                                '& fieldset': {
                                    border: '1px solid #ddd'
                                },
                                '&:hover fieldset': {
                                    border: '1px solid #999',
                                },
                                '&.Mui-focused': {
                                    backgroundColor: 'white',
                                    '& fieldset': {
                                        border: '1.5px solid #000'
                                    }
                                },
                            },
                            '& .MuiOutlinedInput-input': {
                                fontSize: { xs: '14px', sm: '16px' },
                                '&::placeholder': {
                                    fontSize: { xs: '13px', sm: '14px' },
                                    color: '#999'
                                }
                            }
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                setSearchQuery('');
                            }
                        }}
                    />
                </Box>
            </Box>

            <TableContainer
                component={Paper}
                sx={{
                    mt: 2,
                    overflowX: "auto",
                    maxHeight: "calc(100vh - 240px)",
                    overflowY: "auto",
                    backgroundColor: "transparent",
                    borderRadius: 0,
                    boxShadow: "none"
                }}
            >
                <Table
                    sx={{
                        minWidth: 650,
                        // Estilos globales para filas más compactas
                        "& tr": {
                            height: "40px"
                        },
                        "& td, & th": {
                            padding: "6px 16px",
                            lineHeight: "1.3"
                        },
                        // Responsividad para móviles verticales únicamente
                        "@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)": {
                            minWidth: "100%",
                            "& th, & td": {
                                padding: "8px 4px",
                                fontSize: "12px",
                                lineHeight: "1.2"
                            },
                            "& th": {
                                fontSize: "13px",
                                fontWeight: "600"
                            }
                        },
                        // Móviles en horizontal - usar tabla normal pero más compacta
                        "@media (min-width: 481px) and (max-width: 768px) and (orientation: landscape)": {
                            minWidth: "100%",
                            "& th, & td": {
                                padding: "8px 4px",
                                fontSize: "12px",
                                lineHeight: "1.2"
                            },
                            "& th": {
                                fontSize: "11px",
                                fontWeight: "600"
                            }
                        },
                        // Tablets en horizontal - tabla normal con padding reducido
                        "@media (min-width: 769px) and (max-width: 900px) and (orientation: landscape)": {
                            "& th, & td": {
                                padding: "10px 6px",
                                fontSize: "13px"
                            }
                        },
                        // Mejorar responsividad para tablets (vertical y horizontal)
                        "@media (min-width: 769px) and (max-width: 1024px)": {
                            "& tr": {
                                height: "36px !important",
                                "& td": {
                                    height: "36px !important",
                                    paddingTop: "6px",
                                    paddingBottom: "6px",
                                    fontSize: "14px"
                                }
                            },
                            "& td": {
                                fontSize: "14px",
                                paddingTop: "6px",
                                paddingBottom: "6px",
                                minHeight: "36px"
                            }
                        },
                        // Responsividad específica para pantallas grandes (portátiles y desktop)
                        "@media (min-width: 1025px)": {
                            "& tr": {
                                height: "32px !important",
                                "& td": {
                                    height: "32px !important",
                                    paddingTop: "4px",
                                    paddingBottom: "4px",
                                    fontSize: "14px"
                                }
                            },
                            "& td": {
                                fontSize: "14px",
                                paddingTop: "4px",
                                paddingBottom: "4px",
                                minHeight: "32px"
                            }
                        }
                    }}
                >
                    <TableHead>
                        <TableRow>
                            <TableCell
                                padding="checkbox"
                                sx={{
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    padding: '4px 8px'
                                }}
                            >
                                <Checkbox
                                    color="primary"
                                    indeterminate={isIndeterminate}
                                    checked={isAllSelected}
                                    onChange={handleSelectAll}
                                    size="small"
                                    sx={{
                                        '&.Mui-checked': {
                                            color: '#1F2937',
                                        },
                                        '&.MuiCheckbox-indeterminate': {
                                            color: '#1F2937',
                                        },
                                    }}
                                />
                            </TableCell>
                            <TableCell
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: { xs: '120px', sm: '150px' },
                                    color: '#333333'
                                }}
                            >
                                Fecha
                            </TableCell>
                            <TableCell
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '120px',
                                    color: '#333333'
                                }}
                            >
                                Apertura mañana
                            </TableCell>
                            <TableCell
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '130px',
                                    color: '#333333'
                                }}
                            >
                                Cierre mañana
                            </TableCell>
                            <TableCell
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '130px',
                                    color: '#333333'
                                }}
                            >
                                Apertura tarde
                            </TableCell>
                            <TableCell
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '120px',
                                    color: '#333333'
                                }}
                            >
                                Cierre tarde
                            </TableCell>
                            <TableCell
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '110px',
                                    color: '#333333'
                                }}
                            >
                                Estado
                            </TableCell>
                            <TableCell
                            sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '110px',
                                    color: '#333333'
                                }}
                            >
                                Motivo
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredSpecialSchedules.length === 0 ? (
                            <TableRow
                                sx={{
                                    borderBottom: '1px solid #e0e0e0',
                                }}
                            >
                                <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography color="text.secondary">
                                        {editedSpecialSchedules.length === 0
                                            ? "No hay horarios especiales configurados"
                                            : "No se encontraron horarios que coincidan con la búsqueda"
                                        }
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredSpecialSchedules.map((s, index) => {
                                const isEvenRow = index % 2 === 0;
                                const isRowSelected = isSelected(s.id);
                                return (
                                    <TableRow
                                        key={s.id}
                                        sx={{
                                            borderBottom: '1px solid #000000ff',
                                            backgroundColor: isRowSelected
                                                ? 'rgba(25, 118, 210, 0.12)'
                                                : isEvenRow ? '#fafafa' : 'white',
                                            transition: 'background-color 0.3s ease',
                                            "&:hover": {
                                                backgroundColor: isRowSelected
                                                    ? 'rgba(25, 118, 210, 0.18)'
                                                    : '#e3f2fd',
                                            },
                                            // Solo aplicar altura automática en móviles verticales
                                            '@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)': {
                                                height: 'auto',
                                                '& td': {
                                                    height: 'auto'
                                                }
                                            }
                                        }}
                                    >
                                        <TableCell
                                            padding="checkbox"
                                            sx={{
                                                transition: 'background-color 0.3s ease',
                                                padding: '4px 8px',
                                            }}
                                        >
                                            <Checkbox
                                                color="primary"
                                                checked={isRowSelected}
                                                onChange={() => handleSelectOne(s.id)}
                                                size="small"
                                                sx={{
                                                    '&.Mui-checked': {
                                                        color: '#1F2937',
                                                    },
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell
                                            data-label="Fecha"
                                            sx={{
                                                textAlign: "left",
                                                fontWeight: 'bold',
                                                transition: 'background-color 0.3s ease',
                                            }}
                                        >
                                            <Typography
                                                component="span"
                                                onClick={() => handleEdit(s)}
                                                sx={{
                                                    cursor: 'pointer',
                                                    color: '#1976d2',
                                                    textDecoration: 'none',
                                                    '&:hover': {
                                                        textDecoration: 'underline',
                                                        color: '#1565c0'
                                                    },
                                                    fontWeight: 500
                                                }}
                                            >
                                                {dayjs(s.date).format('DD-MM-YYYY')}
                                            </Typography>
                                        </TableCell>
                                        <TableCell
                                            data-label="Apertura mañana"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.morning_opening_time?.slice(0, 5) || '—'}
                                        </TableCell>
                                        <TableCell
                                            data-label="Cierre mañana"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.morning_closing_time?.slice(0, 5) || '—'}
                                        </TableCell>
                                        <TableCell
                                            data-label="Apertura tarde"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.afternoon_opening_time?.slice(0, 5) || '—'}
                                        </TableCell>
                                        <TableCell
                                            data-label="Cierre tarde"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.afternoon_closing_time?.slice(0, 5) || '—'}
                                        </TableCell>
                                        <TableCell
                                            data-label="Estado"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease',
                                                color: s.is_closed ? '#d32f2f' : '#2e7d32',
                                                fontWeight: 600
                                            }}
                                        >
                                            {s.is_closed ? 'Cerrado' : 'Abierto'}
                                        </TableCell>
                                        <TableCell
                                            data-label="Motivo"
                                            sx={{
                                                textAlign: "left",
                                                transition: 'background-color 0.3s ease',
                                            }}
                                        >
                                            {s.reason || '—'}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}


                    </TableBody>
                </Table>
            </TableContainer>

            {errorMessage && (
                <Typography variant="body2" color="error" sx={{ mt: 1, textAlign: 'center' }}>
                    {errorMessage}
                </Typography>
            )}

            {/* Diálogo de confirmación de eliminación múltiple */}
            <Dialog
                open={showDeleteDialog}
                onClose={() => setShowDeleteDialog(false)}
                maxWidth="sm"
                fullWidth
                sx={{
                    '& .MuiDialog-paper': {
                        borderRadius: 0,
                    }
                }}
            >
                <DialogTitle>Confirmar Eliminación</DialogTitle>
                <DialogContent>
                    <Typography>
                        ¿Estás seguro de que deseas eliminar {selectedIds.length} horario(s) especial(es) seleccionado(s)?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={() => {
                            setShowDeleteDialog(false);
                            confirmMultipleDelete();
                        }}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        Si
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

            {/* Diálogo de éxito al eliminar */}
            <Dialog
                open={showDeleteSuccessDialog}
                onClose={() => {
                    setShowDeleteSuccessDialog(false);
                }}
                maxWidth="xs"
                fullWidth
                sx={{
                    borderRadius: 0,
                    '& .MuiDialog-paper': {
                        borderRadius: 0,
                    }
                }}
            >
                <DialogTitle>Reserva eliminada</DialogTitle>
                <DialogContent>
                    <Typography>
                        La reserva ha sido eliminada correctamente.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => {
                            setShowDeleteSuccessDialog(false);
                        }}
                        variant="outlined"
                        sx={{ borderRadius: 0, borderColor: "#000000", color: "#000000", textTransform: 'none' }}
                    >
                        Aceptar
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Diálogo para añadir/editar horario especial */}
            <SpecialSchedulesCard
                storedToken={storedToken}
                open={dialogOpen}
                specialSchedules={editingSchedule}
                isEditing={isEditing}
                existingDates={getExistingDates()}
                onSave={handleDialogSave}
                onClose={handleDialogCancel}
                onRefreshSchedules={refreshSpecialSchedules}
            />
        </Box>
    );
}