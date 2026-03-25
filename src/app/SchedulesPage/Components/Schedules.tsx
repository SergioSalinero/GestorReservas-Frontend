import React, { useState, useEffect } from "react";
import {
    Typography,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Paper,
    MenuItem,
    Select,
    TextField,
    Button,
    Box,
    FormControl
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { useRouter } from 'next/navigation';
import { Schedules } from "@/app/components/helpers";
import SchedulesCard from './SchedulesCard';
import { GET_SCHEDULES } from '@/app/utils/config';

interface Props {
    schedules: Schedules[];
    storedToken: string | null;
}


const daysMap: Record<string, string> = {
    monday: "Lunes",
    tuesday: "Martes",
    wednesday: "Miércoles",
    thursday: "Jueves",
    friday: "Viernes",
    saturday: "Sábado",
    sunday: "Domingo"
};


export default function CustomSchedules({
    schedules,
    storedToken
}: Props) {
    const [editedSchedules, setEditedSchedules] = useState<Schedules[]>([]);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [editingSchedule, setEditingSchedule] = useState<Schedules | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const router = useRouter();

    // Estados para la ficha de schedules
    const [dialogOpen, setDialogOpen] = useState(false);

    // Estados para búsqueda
    const [searchQuery, setSearchQuery] = useState("");
    const [searchField, setSearchField] = useState<"all" | "day" | "morning_opening_time" | "morning_closing_time" | "afternoon_opening_time" | "afternoon_closing_time" | "is_closed">("all");

    useEffect(() => {
        setEditedSchedules(schedules);
    }, [schedules]);

    const handleChange = (
        id: number,
        field: keyof Schedules,
        value: string | number
    ) => {
        setEditedSchedules((prev) =>
            prev.map((s) =>
                s.id === id ? { ...s, [field]: value } : s
            )
        );
    };

    // Funciones de edición y eliminación
    const handleEdit = (schedule: Schedules) => {
        setEditingSchedule({ ...schedule });
        setIsEditing(true);
        setErrorMessage(null);
        setDialogOpen(true);
    };

    const handleDialogSave = (schedule: Schedules) => {
        // Solo actualizar horarios existentes, no crear nuevos
        if (editingSchedule) {
            setEditedSchedules(prev =>
                prev.map(s => s.id === editingSchedule.id ? schedule : s)
            );
        }

        setDialogOpen(false);
        setEditingSchedule(null);
        setIsEditing(false);
        setErrorMessage(null);
    };

    const handleDialogCancel = async () => {
        setDialogOpen(false);
        setEditingSchedule(null);
        setIsEditing(false);
    }

    const refreshSchedules = async () => {
        const schedulesResponse = await fetch(GET_SCHEDULES, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${storedToken}`,
            },
            cache: "no-store"
        });

        if (schedulesResponse.status === 401) {
            router.push('/LoginPage');
            return;
        }
        else {
            if (schedulesResponse.ok) {
                const json = await schedulesResponse.json();
                const fetched: Schedules[] = json.schedulesData ?? json.data ?? json ?? [];
                setEditedSchedules(fetched);
            }
        }
    }

    const validateSchedule = (schedule: Schedules): string | null => {
        if (schedule.is_closed) return null;

        const mo = schedule.morning_opening_time;
        const mc = schedule.morning_closing_time;
        const ao = schedule.afternoon_opening_time;
        const ac = schedule.afternoon_closing_time;

        if (mc && !mo) return "No puedes establecer un cierre por la mañana sin apertura.";
        if (!mc && mo) return "No puedes establecer una apertura por la mañana sin cierre.";
        if (ac && !ao) return "No puedes establecer un cierre por la tarde sin apertura.";
        if (!ac && ao) return "No puedes establecer una apertura por la tarde sin cierre.";

        if (mo && mc && mo >= mc) return "El cierre por la mañana debe ser posterior a la apertura.";
        if (ao && ac && ao >= ac) return "El cierre por la tarde debe ser posterior a la apertura.";

        if (!mo && !mc && !ao && !ac) return "Debe establecer al menos un horario de apertura y cierre.";

        return null;
    };

    // Función para filtrar horarios
    const filteredSchedules = editedSchedules.filter(schedule => {
        if (!searchQuery.trim()) return true;

        const query = searchQuery.toLowerCase().trim();

        switch (searchField) {
            case "all":
                return (
                    daysMap[schedule.day].toLowerCase().includes(query) ||
                    (schedule.morning_opening_time && schedule.morning_opening_time.toLowerCase().includes(query)) ||
                    (schedule.morning_closing_time && schedule.morning_closing_time.toLowerCase().includes(query)) ||
                    (schedule.afternoon_opening_time && schedule.afternoon_opening_time.toLowerCase().includes(query)) ||
                    (schedule.afternoon_closing_time && schedule.afternoon_closing_time.toLowerCase().includes(query)) ||
                    (schedule.is_closed ? 'cerrado' : 'abierto').includes(query)
                );
            case "day":
                return daysMap[schedule.day].toLowerCase().includes(query);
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
                        disabled={true}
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
                        disabled={true}
                    >
                        Editar
                    </Button>

                    <Button
                        sx={{
                            backgroundColor: 'transparent',
                            color: 'rgba(0, 0, 0, 0.5)',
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
                        disabled={true}
                    >
                        Eliminar
                    </Button>
                </Box>

                {/* Campo de búsqueda situado completamente a la derecha */}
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
                            <MenuItem value="day">Día</MenuItem>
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
                                searchField === "day" ? "Buscar por día..." :
                                    searchField === "morning_opening_time" ? "Buscar por apertura mañana (HH:MM)..." :
                                        searchField === "morning_closing_time" ? "Buscar por cierre mañana (HH:MM)..." :
                                            searchField === "afternoon_opening_time" ? "Buscar por apertura tarde (HH:MM)..." :
                                                searchField === "afternoon_closing_time" ? "Buscar por cierre tarde (HH:MM)..." :
                                                    searchField === "is_closed" ? "Buscar por estado (abierto/cerrado)..." :
                                                        "Buscar horarios laborales..."
                        }
                        variant="outlined"
                        size="small"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        fullWidth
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
                    maxHeight: "calc(100vh - 160px)",
                    overflowY: "auto",
                    backgroundColor: "transparent",
                    borderRadius: 0,
                    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                    "&:hover": {
                        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)"
                    }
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
                                sx={{
                                    fontSize: '15px',
                                    position: 'sticky',
                                    top: 0,
                                    backgroundColor: 'white',
                                    zIndex: 100,
                                    borderBottom: '1px solid #000000ff',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    minWidth: '120px',
                                    color: '#333333',
                                    textAlign: 'left',
                                }}
                            >
                                Día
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
                                    color: '#333333',
                                    textAlign: 'center'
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
                                    color: '#333333',
                                    textAlign: 'center'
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
                                    color: '#333333',
                                    textAlign: 'center'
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
                                    color: '#333333',
                                    textAlign: 'center'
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
                                    color: '#333333',
                                    textAlign: 'center'
                                }}
                            >
                                Estado
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredSchedules.length === 0 ? (
                            <TableRow
                                sx={{
                                    borderBottom: '1px solid #e0e0e0',
                                }}
                            >
                                <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography color="text.secondary">
                                        {editedSchedules.length === 0
                                            ? "No hay horarios laborales configurados"
                                            : "No se encontraron horarios que coincidan con la búsqueda"
                                        }
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredSchedules.map((s, index) => {
                                const isEvenRow = index % 2 === 0;
                                return (
                                    <TableRow
                                        key={s.id}
                                        sx={{
                                            borderBottom: '1px solid #000000ff',
                                            backgroundColor: isEvenRow ? '#fafafa' : 'white',
                                            transition: 'background-color 0.3s ease',
                                            "&:hover": {
                                                backgroundColor: '#e3f2fd',
                                            },
                                            '@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)': {
                                                height: 'auto',
                                                '& td': {
                                                    height: 'auto'
                                                }
                                            }
                                        }}
                                    >
                                        <TableCell
                                            data-label="Día"
                                            sx={{
                                                textAlign: "left",
                                                fontWeight: 'bold',
                                                transition: 'background-color 0.3s ease'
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
                                                {daysMap[s.day]}
                                            </Typography>
                                        </TableCell>
                                        <TableCell
                                            data-label="Apertura mañana"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.morning_opening_time?.slice(0, 5) || "—"}
                                        </TableCell>
                                        <TableCell
                                            data-label="Cierre mañana"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.morning_closing_time?.slice(0, 5) || "—"}
                                        </TableCell>
                                        <TableCell
                                            data-label="Apertura tarde"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.afternoon_opening_time?.slice(0, 5) || "—"}
                                        </TableCell>
                                        <TableCell
                                            data-label="Cierre tarde"
                                            sx={{
                                                textAlign: "center",
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {s.afternoon_closing_time?.slice(0, 5) || "—"}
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

                                    </TableRow>
                                );
                            }))}
                    </TableBody>
                </Table>
            </TableContainer>

            {errorMessage && (
                <Typography variant="body2" color="error" sx={{ mt: 1, textAlign: 'center' }}>
                    {errorMessage}
                </Typography>
            )}

            {/* Ficha para añadir/editar horario laboral */}
            <SchedulesCard
                storedToken={storedToken}
                open={dialogOpen}
                schedule={editingSchedule}
                onSave={handleDialogSave}
                onClose={handleDialogCancel}
                onRefreshSchedules={refreshSchedules}
            />

        </Box>
    );
}