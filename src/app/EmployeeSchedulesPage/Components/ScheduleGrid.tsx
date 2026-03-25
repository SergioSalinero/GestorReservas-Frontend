"use client";

import { useState } from "react";
import {
    Box,
    Paper,
    Typography,
    Tooltip,
    Popover,
    Button,
    MenuItem,
    Select,
    FormControl,
    IconButton,
    Chip,
    Snackbar,
    Alert
} from "@mui/material";
import { Add, Clear, DragIndicator, ContentCopy, Settings, ChevronLeft, ChevronRight, CalendarViewWeek, CalendarMonth } from "@mui/icons-material";
import dayjs, { Dayjs } from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import { useRouter } from "next/navigation";

import { Employee, EmployeeSchedules, TimeBlocks, Schedules, SpecialSchedules, formatTimeBlockLabel } from "@/app/components/helpers";
import { POST_EMPLOYEE_SCHEDULE, POST_EDIT_EMPLOYEE_SCHEDULE, POST_DELETE_EMPLOYEE_SCHEDULE } from "@/app/utils/config";

dayjs.extend(isoWeek);

interface Props {
    viewType: "week" | "month";
    currentDate: Dayjs;
    employees: Employee[];
    schedules: EmployeeSchedules[];
    timeBlocks: TimeBlocks[];
    localSchedules: Schedules[];
    specialSchedules: SpecialSchedules[];
    onScheduleChange: (schedules: EmployeeSchedules[]) => void;
    onViewTypeChange: (viewType: "week" | "month") => void;
    onPreviousPeriod: () => void;
    onNextPeriod: () => void;
    onToday: () => void;
    onOpenTimeBlocksDialog: () => void;
    onOpenCopyScheduleDialog: () => void;
    storedToken: string;
}

export default function ScheduleGrid({
    viewType,
    currentDate,
    employees,
    schedules,
    timeBlocks,
    localSchedules,
    specialSchedules,
    onScheduleChange,
    onViewTypeChange,
    onPreviousPeriod,
    onNextPeriod,
    onToday,
    onOpenTimeBlocksDialog,
    onOpenCopyScheduleDialog,
    storedToken,
}: Props) {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [selectedCell, setSelectedCell] = useState<{
        employeeId: string;
        date: string;
    } | null>(null);
    const [draggedTimeBlock, setDraggedTimeBlock] = useState<TimeBlocks | null>(null);
    const [dropTarget, setDropTarget] = useState<{ employeeId: string; date: string } | null>(
        null
    );
    const [alertMessage, setAlertMessage] = useState("");
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);

    // Generar días según el tipo de vista
    const getDays = (): Dayjs[] => {
        if (viewType === "week") {
            const startOfWeek = currentDate.startOf("isoWeek");
            return Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, "day"));
        } else {
            const startOfMonth = currentDate.startOf("month");
            const daysInMonth = currentDate.daysInMonth();
            return Array.from({ length: daysInMonth }, (_, i) =>
                startOfMonth.add(i, "day")
            );
        }
    };

    const router = useRouter();
    const days = getDays();

    const getPeriodLabel = (): string => {
        if (viewType === "week") {
            const startOfWeek = currentDate.startOf("isoWeek");
            const endOfWeek = currentDate.endOf("isoWeek");
            return `${startOfWeek.format("D MMM")} - ${endOfWeek.format("D MMM YYYY")}`;
        } else {
            return currentDate.format("MMMM YYYY");
        }
    };

    // Obtener el horario de un empleado en una fecha específica
    const getSchedule = (employeeId: string, date: string): EmployeeSchedules | null => {
        const found = schedules.find((s) => {
            // Normalizar la fecha del schedule (puede venir en formato ISO)
            const scheduleDate = dayjs(s.date).format("YYYY-MM-DD");
            return s.employee_id === employeeId && scheduleDate === date;
        });

        return found || null;
    };

    // Obtener el bloque de tiempo asociado a un horario
    const getTimeBlock = (schedule: EmployeeSchedules | null): TimeBlocks | null => {
        if (!schedule || !schedule.time_block_id) return null;
        return timeBlocks.find((tb) => tb.id === schedule.time_block_id) || null;
    };

    // Verificar si el local está cerrado en una fecha específica
    const isLocalClosed = (date: Dayjs): boolean => {
        const dateStr = date.format("YYYY-MM-DD");

        // Primero verificar si hay un horario especial para esta fecha
        // Las fechas del backend vienen en formato ISO, necesitamos convertirlas
        const specialSchedule = specialSchedules.find(ss => {
            // Convertir la fecha ISO del backend a formato YYYY-MM-DD en zona local
            const specialDate = dayjs(ss.date).format("YYYY-MM-DD");
            return specialDate === dateStr;
        });

        if (specialSchedule) {
            return specialSchedule.is_closed;
        }

        // Si no hay horario especial, verificar el horario regular del día de la semana
        // Mapeo de días en diferentes formatos
        const dayNumber = date.day(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
        const dayNames = {
            0: ['domingo', 'sunday', 'dom', 'sun'],
            1: ['lunes', 'monday', 'lun', 'mon'],
            2: ['martes', 'tuesday', 'mar', 'tue'],
            3: ['miércoles', 'miercoles', 'wednesday', 'mié', 'mie', 'wed'],
            4: ['jueves', 'thursday', 'jue', 'thu'],
            5: ['viernes', 'friday', 'vie', 'fri'],
            6: ['sábado', 'sabado', 'saturday', 'sáb', 'sab', 'sat']
        };

        const possibleDayNames = dayNames[dayNumber as keyof typeof dayNames];
        const regularSchedule = localSchedules.find(s =>
            possibleDayNames.some(dayName => s.day.toLowerCase() === dayName)
        );

        if (regularSchedule) {
            return regularSchedule.is_closed;
        }

        return false;
    };

    const handleCellClick = (
        event: React.MouseEvent<HTMLElement>,
        employeeId: string,
        date: string
    ) => {
        setSelectedCell({ employeeId, date });
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setSelectedCell(null);
    };

    const handleAssignTimeBlock = async (timeBlockId: string) => {
        if (!selectedCell && !dropTarget) return;

        const target = selectedCell || dropTarget;
        if (!target) return;

        const timeBlock = timeBlocks.find((tb) => tb.id === timeBlockId);
        if (!timeBlock) return;

        const existingSchedule = getSchedule(target.employeeId, target.date);

        if (existingSchedule) {
            // Actualizar horario existente
            try {
                const response = await fetch(POST_EDIT_EMPLOYEE_SCHEDULE, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                    body: JSON.stringify({
                        employeeSchedulesData: {
                            id: existingSchedule.id,
                            employee_id: existingSchedule.employee_id,
                            time_block_id: timeBlockId,
                            date: target.date,
                            morning_opening_time: timeBlock.morning_opening_time,
                            morning_closing_time: timeBlock.morning_closing_time,
                            afternoon_opening_time: timeBlock.afternoon_opening_time,
                            afternoon_closing_time: timeBlock.afternoon_closing_time,
                        }
                    })
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        setShowErrorAlert(true);
                        setAlertMessage("Error al guardar el bloque de tiempo");
                    } else {
                        setShowSuccessAlert(true);
                        setAlertMessage("Bloque de tiempo guardado con éxito");

                        const updatedSchedules = schedules.map((s) => {
                            const scheduleDate = dayjs(s.date).format("YYYY-MM-DD");
                            return s.employee_id === target.employeeId && scheduleDate === target.date
                                ? {
                                    ...s,
                                    time_block_id: timeBlockId,
                                    morning_opening_time: timeBlock.morning_opening_time,
                                    morning_closing_time: timeBlock.morning_closing_time,
                                    afternoon_opening_time: timeBlock.afternoon_opening_time,
                                    afternoon_closing_time: timeBlock.afternoon_closing_time,
                                    updated_at: new Date().toISOString(),
                                }
                                : s;
                        });
                        onScheduleChange(updatedSchedules);
                    }
                }
            } catch (error) {
                setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
                setShowErrorAlert(true);
            }
        } else {
            // Crear nuevo horario
            try {
                const response = await fetch(POST_EMPLOYEE_SCHEDULE, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                    body: JSON.stringify({
                        employeeSchedulesData: {
                            employee_id: target.employeeId,
                            time_block_id: timeBlockId,
                            date: target.date,
                            morning_opening_time: timeBlock.morning_opening_time,
                            morning_closing_time: timeBlock.morning_closing_time,
                            afternoon_opening_time: timeBlock.afternoon_opening_time,
                            afternoon_closing_time: timeBlock.afternoon_closing_time,
                        }
                    })
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        setShowErrorAlert(true);
                        setAlertMessage("Error al guardar el bloque de tiempo");
                    } else {
                        setShowSuccessAlert(true);
                        setAlertMessage("Bloque de tiempo guardado con éxito");

                        const data = await response.json();
                        const employeeSchedulesData = data.employeeSchedulesData;
                        const newSchedule: EmployeeSchedules = {
                            id: employeeSchedulesData.id,
                            employee_id: employeeSchedulesData.employee_id,
                            time_block_id: employeeSchedulesData.time_block_id,
                            date: employeeSchedulesData.date,
                            morning_opening_time: employeeSchedulesData.morning_opening_time,
                            morning_closing_time: employeeSchedulesData.morning_closing_time,
                            afternoon_opening_time: employeeSchedulesData.afternoon_opening_time,
                            afternoon_closing_time: employeeSchedulesData.afternoon_closing_time,
                            created_at: employeeSchedulesData.created_at,
                            updated_at: employeeSchedulesData.updated_at,
                        };

                        onScheduleChange([...schedules, newSchedule]);
                    }
                }
            } catch (error) {
                setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
                setShowErrorAlert(true);
            }
        }

        handleClose();
    };

    const handleRemoveSchedule = async () => {
        if (!selectedCell) return;

        try {
            const response = await fetch(POST_DELETE_EMPLOYEE_SCHEDULE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    employeeSchedulesData: {
                        id: getSchedule(selectedCell.employeeId, selectedCell.date)?.id,
                    }
                })
            });

            if (response.status === 401) {
                router.push('/LoginPage');
                return;
            }
            else {
                if (!response.ok) {
                    setShowErrorAlert(true);
                    setAlertMessage("Error al guardar el bloque de tiempo");
                } else {
                    setShowSuccessAlert(true);
                    setAlertMessage("Bloque de tiempo guardado con éxito");

                    const updatedSchedules = schedules.filter((s) => {
                        const scheduleDate = dayjs(s.date).format("YYYY-MM-DD");
                        return !(s.employee_id === selectedCell.employeeId && scheduleDate === selectedCell.date);
                    });
                    onScheduleChange(updatedSchedules);
                    handleClose();
                }
            }
        } catch (error) {
            setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
            setShowErrorAlert(true);
        }
    };

    // Drag and Drop handlers
    const handleDragStart = (timeBlock: TimeBlocks) => {
        setDraggedTimeBlock(timeBlock);
    };

    const handleDragEnd = () => {
        setDraggedTimeBlock(null);
        setDropTarget(null);
    };

    const handleDragOver = (e: React.DragEvent, employeeId: string, date: string) => {
        e.preventDefault();
        setDropTarget({ employeeId, date });
    };

    const handleDragLeave = () => {
        setDropTarget(null);
    };

    const handleDrop = async (e: React.DragEvent, employeeId: string, date: string) => {
        e.preventDefault();
        if (!draggedTimeBlock) return;

        // Establecer el target antes de asignar
        setDropTarget({ employeeId, date });

        // Asignar el timeblock usando el target actual
        const timeBlock = timeBlocks.find((tb) => tb.id === draggedTimeBlock.id);
        if (!timeBlock) return;

        const existingSchedule = getSchedule(employeeId, date);

        if (existingSchedule) {
            // Actualizar horario existente
            try {
                const response = await fetch(POST_EDIT_EMPLOYEE_SCHEDULE, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                    body: JSON.stringify({
                        employeeSchedulesData: {
                            id: existingSchedule.id,
                            employee_id: existingSchedule.employee_id,
                            time_block_id: draggedTimeBlock.id,
                            date: date,
                            morning_opening_time: draggedTimeBlock.morning_opening_time,
                            morning_closing_time: draggedTimeBlock.morning_closing_time,
                            afternoon_opening_time: draggedTimeBlock.afternoon_opening_time,
                            afternoon_closing_time: draggedTimeBlock.afternoon_closing_time,
                        }
                    })
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        setShowErrorAlert(true);
                        setAlertMessage("Error al guardar el bloque de tiempo");
                    } else {
                        setShowSuccessAlert(true);
                        setAlertMessage("Bloque de tiempo guardado con éxito");

                        const updatedSchedules = schedules.map((s) => {
                            const scheduleDate = dayjs(s.date).format("YYYY-MM-DD");
                            return s.employee_id === employeeId && scheduleDate === date
                                ? {
                                    ...s,
                                    time_block_id: draggedTimeBlock.id,
                                    date: existingSchedule.date,
                                    morning_opening_time: timeBlock.morning_opening_time,
                                    morning_closing_time: timeBlock.morning_closing_time,
                                    afternoon_opening_time: timeBlock.afternoon_opening_time,
                                    afternoon_closing_time: timeBlock.afternoon_closing_time,
                                    updated_at: new Date().toISOString(),
                                }
                                : s;
                        });
                        onScheduleChange(updatedSchedules);
                    }
                }
            } catch (error) {
                setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
                setShowErrorAlert(true);
            }
        } else {
            // Crear nuevo horario
            try {
                const response = await fetch(POST_EMPLOYEE_SCHEDULE, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                    body: JSON.stringify({
                        employeeSchedulesData: {
                            employee_id: employeeId,
                            time_block_id: timeBlock.id,
                            date: date,
                            morning_opening_time: timeBlock.morning_opening_time,
                            morning_closing_time: timeBlock.morning_closing_time,
                            afternoon_opening_time: timeBlock.afternoon_opening_time,
                            afternoon_closing_time: timeBlock.afternoon_closing_time,
                        }
                    })
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                    return;
                }
                else {
                    if (!response.ok) {
                        setShowErrorAlert(true);
                        setAlertMessage("Error al guardar el bloque de tiempo");
                    } else {
                        setShowSuccessAlert(true);
                        setAlertMessage("Bloque de tiempo guardado con éxito");

                        const data = await response.json();
                        const employeeSchedulesData = data.employeeSchedulesData;
                        const newSchedule: EmployeeSchedules = {
                            id: employeeSchedulesData.id,
                            employee_id: employeeSchedulesData.employee_id,
                            time_block_id: employeeSchedulesData.time_block_id,
                            date: employeeSchedulesData.date,
                            morning_opening_time: employeeSchedulesData.morning_opening_time,
                            morning_closing_time: employeeSchedulesData.morning_closing_time,
                            afternoon_opening_time: employeeSchedulesData.afternoon_opening_time,
                            afternoon_closing_time: employeeSchedulesData.afternoon_closing_time,
                            created_at: employeeSchedulesData.created_at,
                            updated_at: employeeSchedulesData.updated_at,
                        };

                        onScheduleChange([...schedules, newSchedule]);
                    }
                }
            } catch (error) {
                setAlertMessage(`Error guardando el bloque de tiempo: ${error}`);
                setShowErrorAlert(true);
            }
        }

        // Limpiar estados
        setDraggedTimeBlock(null);
        setDropTarget(null);
    };

    const formatTimeBlock = (time: string): string => {
        return time.slice(0, 5);
    };

    const formatTimeRange = (schedule: EmployeeSchedules | null): string => {
        if (!schedule) return "";

        const parts: string[] = [];

        if (schedule.morning_opening_time && schedule.morning_closing_time) {
            parts.push(`${formatTimeBlock(schedule.morning_opening_time)}-${formatTimeBlock(schedule.morning_closing_time)}`);
        }

        if (schedule.afternoon_opening_time && schedule.afternoon_closing_time) {
            parts.push(`${formatTimeBlock(schedule.afternoon_opening_time)}-${formatTimeBlock(schedule.afternoon_closing_time)}`);
        }

        return parts.join(" / ");
    };



    const open = Boolean(anchorEl);

    if (employees.length === 0) {
        return (
            <Box
                sx={{
                    textAlign: "center",
                    py: 8,
                    border: "2px dashed #ddd",
                    backgroundColor: "#f9f9f9",
                }}
            >
                <Typography variant="body1" sx={{ color: "#999" }}>
                    No hay empleados registrados
                </Typography>
            </Box>
        );
    }

    return (
        <>
            {/* Controls */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: { xs: 2, sm: 1 },
                    flexDirection: { xs: "column", md: "row" },
                    gap: 2,
                }}
            >
                {/* View Type Toggle */}
                <Box
                    sx={{
                        display: "flex",
                        gap: 2,
                        alignItems: "center",
                        width: { xs: "100%", md: "auto" },
                        flexWrap: { xs: "wrap", md: "nowrap" },
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            border: "1px solid #262627ff",
                            width: { xs: "100%", md: "auto" },
                        }}
                    >
                        <Button
                            onClick={() => onViewTypeChange("week")}
                            sx={{
                                borderRadius: 0,
                                color: viewType === "week" ? "white" : "#262627ff",
                                backgroundColor: viewType === "week" ? "#262627ff" : "transparent",
                                textTransform: "none",
                                fontSize: { xs: "13px", sm: "12px" },
                                padding: { xs: "6px 12px", sm: "3px 6px" },
                                flex: { xs: 1, md: "0 0 auto" },
                                "&:hover": {
                                    backgroundColor: viewType === "week" ? "#494950ff" : "rgba(0, 0, 0, 0.04)",
                                },
                            }}
                        >
                            <CalendarViewWeek sx={{ mr: { xs: 0.5, sm: 0.5 }, fontSize: { xs: 18, sm: 18 } }} />
                            Semana
                        </Button>
                        <Button
                            onClick={() => onViewTypeChange("month")}
                            sx={{
                                borderRadius: 0,
                                borderLeft: "1px solid #262627ff",
                                color: viewType === "month" ? "white" : "#262627ff",
                                backgroundColor: viewType === "month" ? "#262627ff" : "transparent",
                                textTransform: "none",
                                fontSize: { xs: "13px", sm: "12px" },
                                padding: { xs: "6px 12px", sm: "3px 6px" },
                                flex: { xs: 1, md: "0 0 auto" },
                                "&:hover": {
                                    backgroundColor: viewType === "month" ? "#494950ff" : "rgba(0, 0, 0, 0.04)",
                                },
                            }}
                        >
                            <CalendarMonth sx={{ mr: { xs: 0.5, sm: 0.5 }, fontSize: { xs: 18, sm: 18 } }} />
                            Mes
                        </Button>
                    </Box>

                    {viewType === "week" && (
                        <Button
                            variant="outlined"
                            startIcon={<ContentCopy sx={{ fontSize: { xs: 18, sm: 20 } }} />}
                            onClick={onOpenCopyScheduleDialog}
                            sx={{
                                borderColor: "#262627ff",
                                color: "#262627ff",
                                borderRadius: 0,
                                textTransform: "none",
                                fontSize: { xs: "12px", sm: "12px" },
                                padding: { xs: "6px 12px", sm: "3px 6px" },
                                flex: { xs: 1, md: "0 0 auto" },
                                "&:hover": {
                                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                                },
                            }}
                        >
                            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Copiar Semana</Box>
                            <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>Copiar Semana</Box>
                        </Button>
                    )}

                    <Button
                        variant="outlined"
                        startIcon={<Settings sx={{ fontSize: { xs: 18, sm: 20 } }} />}
                        onClick={onOpenTimeBlocksDialog}
                        sx={{
                            borderColor: "#262627ff",
                            color: "#262627ff",
                            borderRadius: 0,
                            textTransform: "none",
                            fontSize: { xs: "12px", sm: "12px" },
                            padding: { xs: "6px 12px", sm: "3px 6px" },
                            flex: { xs: 1, md: "0 0 auto" },
                            "&:hover": {
                                backgroundColor: "rgba(0, 0, 0, 0.04)",
                            },
                        }}
                    >
                        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Gestionar Etiquetas</Box>
                        <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>Etiquetas</Box>
                    </Button>
                </Box>

                {/* Navigation */}
                <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.25, sm: 1 }, width: { xs: "100%", md: "auto" } }}>
                    <Button
                        variant="outlined"
                        onClick={onToday}
                        sx={{
                            borderColor: "#262627ff",
                            color: "#262627ff",
                            borderRadius: 0,
                            textTransform: "none",
                            minWidth: { xs: "50px", sm: "60px" },
                            fontSize: { xs: "10px", sm: "12px" },
                            padding: { xs: "4px 8px", sm: "3px 6px" },
                            "&:hover": {
                                borderColor: "#494950ff",
                                backgroundColor: "rgba(0, 0, 0, 0.04)",
                            },
                        }}
                    >
                        Hoy
                    </Button>

                    <IconButton
                        onClick={onPreviousPeriod}
                        size="small"
                        sx={{
                            color: "#262627ff",
                            border: "1px solid #262627ff",
                            borderRadius: 0,
                            padding: { xs: "4px", sm: "2px" },
                            "&:hover": {
                                backgroundColor: "rgba(0, 0, 0, 0.04)",
                            },
                        }}
                    >
                        <ChevronLeft sx={{ fontSize: { xs: 18, sm: 24 } }} />
                    </IconButton>

                    <Typography
                        sx={{
                            minWidth: { xs: "100px", sm: "160px", md: "150px" },
                            textAlign: "center",
                            fontWeight: 600,
                            fontSize: { xs: "11px", sm: "12px", md: "12px" },
                            textTransform: "capitalize",
                            flex: { xs: 1, sm: "0 0 auto" },
                            px: { xs: 0, sm: 0 },
                        }}
                    >
                        {getPeriodLabel()}
                    </Typography>

                    <IconButton
                        onClick={onNextPeriod}
                        size="small"
                        sx={{
                            color: "#262627ff",
                            border: "1px solid #262627ff",
                            borderRadius: 0,
                            padding: { xs: "4px", sm: "2px" },
                            "&:hover": {
                                backgroundColor: "rgba(0, 0, 0, 0.04)",
                            },
                        }}
                    >
                        <ChevronRight sx={{ fontSize: { xs: 18, sm: 24 } }} />
                    </IconButton>
                </Box>
            </Box>

            <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: { xs: 1.5, sm: 2 }, alignItems: { sm: "stretch" }, height: "calc(100vh - 140px)" }}>
                {/* Schedule Grid */}
                <Paper
                    sx={{
                        flex: 1,
                        overflow: "auto",
                        border: "1px solid #ddd",
                        borderRadius: 0,
                        boxShadow: "none",
                        order: { xs: 2, sm: 1 },
                        maxHeight: "100%",
                    }}
                >
                    <Box sx={{
                        minWidth: viewType === "week"
                            ? { xs: `${100 + (days.length * 80)}px`, sm: `${120 + (days.length * 90)}px`, md: `${150 + (days.length * 100)}px` }
                            : { xs: `${100 + (days.length * 80)}px`, sm: `${120 + (days.length * 90)}px`, md: `${150 + (days.length * 100)}px` },
                        width: viewType === "week" ? { xs: "auto", sm: "100%", md: "100%" } : "auto",
                        height: "10px",
                    }}>
                        {/* Header con días */}
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: viewType === "week"
                                    ? { xs: `100px repeat(${days.length}, 80px)`, sm: `120px repeat(${days.length}, 90px)`, md: `130px repeat(${days.length}, 100px)` }
                                    : { xs: `100px repeat(${days.length}, 80px)`, sm: `120px repeat(${days.length}, 90px)`, md: `130px repeat(${days.length}, 100px)` },
                                backgroundColor: "#f5f5f5",
                                borderBottom: "2px solid #ddd",
                            }}
                        >
                            <Box
                                sx={{
                                    p: { xs: 0.75, sm: 1, md: 1.25 },
                                    borderRight: "1px solid #ddd",
                                    fontWeight: 600,
                                    fontSize: { xs: "11px", sm: "12px", md: "14px" },
                                }}
                            >
                                Empleado
                            </Box>
                            {days.map((day) => (
                                <Box
                                    key={day.format("YYYY-MM-DD")}
                                    sx={{
                                        p: { xs: 0.5, sm: 0.75, md: 0.4 },
                                        borderRight: "1px solid #ddd",
                                        textAlign: "center",
                                        "&:last-child": {
                                            borderRight: "none",
                                        },
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: { xs: "10px", sm: "11px", md: "11px" },
                                            color: "#666",
                                            textTransform: "uppercase",
                                        }}
                                    >
                                        {day.format("ddd")}
                                    </Typography>
                                    <Typography
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: { xs: "13px", sm: "14px", md: "13px" },
                                            color:
                                                day.isSame(dayjs(), "day")
                                                    ? "#262627ff"
                                                    : "#333",
                                        }}
                                    >
                                        {day.format("D")}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>

                        {/* Filas de empleados */}
                        {employees
                            .filter((emp) => emp.is_active)
                            .map((employee) => (
                                <Box
                                    key={employee.id}
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: viewType === "week"
                                            ? { xs: `100px repeat(${days.length}, 80px)`, sm: `120px repeat(${days.length}, 90px)`, md: `130px repeat(${days.length}, 100px)` }
                                            : { xs: `100px repeat(${days.length}, 80px)`, sm: `120px repeat(${days.length}, 90px)`, md: `130px repeat(${days.length}, 100px)` },
                                        borderBottom: "1px solid #ddd",
                                        "&:last-child": {
                                            borderBottom: "none",
                                        },
                                    }}
                                >
                                    {/* Nombre del empleado */}
                                    <Box
                                        sx={{
                                            p: { xs: 0.75, sm: 1, md: 1.25 },
                                            borderRight: "1px solid #ddd",
                                            display: "flex",
                                            alignItems: "center",
                                            backgroundColor: "#fafafa",
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontWeight: 500,
                                                fontSize: { xs: "11px", sm: "12px", md: "13px" },
                                                wordBreak: "break-word",
                                                lineHeight: 1.2,
                                            }}
                                        >
                                            {employee.name}
                                        </Typography>
                                    </Box>

                                    {/* Celdas de horario */}
                                    {days.map((day) => {
                                        const dateStr = day.format("YYYY-MM-DD");
                                        const schedule = getSchedule(employee.id, dateStr);
                                        const timeBlock = getTimeBlock(schedule);
                                        const isToday = day.isSame(dayjs(), "day");
                                        const isWeekend = day.day() === 0 || day.day() === 6;
                                        const isClosed = isLocalClosed(day);

                                        return (
                                            <Tooltip
                                                key={dateStr}
                                                title={
                                                    isClosed
                                                        ? "Local cerrado"
                                                        : schedule?.time_block_id != null
                                                            ? formatTimeRange(schedule)
                                                            : "Click para asignar horario"
                                                }
                                                arrow
                                            >
                                                <Box
                                                    onClick={(e) =>
                                                        !isClosed && handleCellClick(e, employee.id, dateStr)
                                                    }
                                                    onDragOver={(e) =>
                                                        !isClosed && handleDragOver(e, employee.id, dateStr)
                                                    }
                                                    onDragLeave={handleDragLeave}
                                                    onDrop={(e) => !isClosed && handleDrop(e, employee.id, dateStr)}
                                                    sx={{
                                                        p: { xs: 0.4, sm: 0.5, md: 0 },
                                                        minHeight: { xs: "40px", sm: "45px", md: "50px" },
                                                        borderRight: "1px solid #ddd",
                                                        backgroundColor: isClosed
                                                            ? "rgba(255, 111, 111, 0.76)"
                                                            : dropTarget?.employeeId === employee.id &&
                                                                dropTarget?.date === dateStr
                                                                ? "rgba(76, 175, 80, 0.15)"
                                                                : isToday
                                                                    ? "rgba(38, 38, 39, 0.05)"
                                                                    : isWeekend
                                                                        ? "#f9f9f9"
                                                                        : "white",
                                                        cursor: isClosed ? "not-allowed" : "pointer",
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        gap: 0.5,
                                                        transition: "background-color 0.2s",
                                                        border: isClosed
                                                            ? "2px solid rgba(255, 49, 49, 0.76)"
                                                            : dropTarget?.employeeId === employee.id &&
                                                                dropTarget?.date === dateStr
                                                                ? "2px dashed #4caf50"
                                                                : "none",
                                                        "&:hover": {
                                                            backgroundColor: isClosed
                                                                ? "rgba(255, 49, 49, 0.76)"
                                                                : "rgba(38, 38, 39, 0.08)",
                                                        },
                                                        "&:last-child": {
                                                            borderRight: "none",
                                                        },
                                                    }}
                                                >
                                                    {schedule?.time_block_id != null ? (
                                                        <Chip
                                                            label={formatTimeRange(schedule)}
                                                            size="small"
                                                            sx={{
                                                                backgroundColor: "#f5f5f5",
                                                                color: "#333",
                                                                fontSize: { xs: "9px", sm: "10px", md: "11px" },
                                                                fontWeight: 600,
                                                                height: "auto",
                                                                minHeight: { xs: "20px", sm: "22px", md: "24px" },
                                                                padding: { xs: "4px 6px", sm: "5px 7px", md: "6px 8px" },
                                                                borderRadius: 0,
                                                                maxWidth: "100%",
                                                                borderLeft: `4px solid ${getTimeBlock(schedule)?.color || "#262627ff"}`,
                                                                "& .MuiChip-label": {
                                                                    padding: 0,
                                                                    whiteSpace: "normal",
                                                                    textAlign: "center",
                                                                    lineHeight: { xs: 1.2, sm: 1.25, md: 1.3 },
                                                                    wordBreak: "break-word",
                                                                },
                                                            }}
                                                        />
                                                    ) : (!isClosed ?
                                                        <Add
                                                            sx={{
                                                                fontSize: { xs: 16, sm: 18, md: 20 },
                                                                color: "#999",
                                                            }}
                                                        />
                                                        : <Typography
                                                            sx={{ color: 'white' }}
                                                        >
                                                            Cerrado
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Tooltip>
                                        );
                                    })}
                                </Box>
                            ))}
                    </Box>
                </Paper>

                {/* Panel de Etiquetas - Lado Derecho en escritorio y tabletas, arriba en móvil */}
                <Paper
                    sx={{
                        width: { xs: "100%", sm: "180px" },
                        border: "1px solid #ddd",
                        borderRadius: 0,
                        boxShadow: "none",
                        p: { xs: 1.5, sm: 1 },
                        order: { xs: 1, sm: 2 },
                        display: "flex",
                        flexDirection: "column",
                        maxHeight: { xs: "200px", sm: "100%" },
                        overflow: "hidden",
                    }}
                >
                    <Typography
                        sx={{
                            fontWeight: 600,
                            fontSize: { xs: "13px", sm: "14px" },
                            mb: { xs: 1.5, sm: 2 },
                            color: "#262627ff",
                        }}
                    >
                        Etiquetas Horarias
                    </Typography>

                    {timeBlocks.length === 0 ? (
                        <Typography sx={{ fontSize: { xs: "12px", sm: "13px" }, color: "#666", textAlign: "center", py: { xs: 2, sm: 4 } }}>
                            No hay etiquetas creadas
                        </Typography>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: { xs: "row", sm: "column" }, gap: { xs: 1, sm: 1.5 }, flexWrap: { xs: "wrap", sm: "nowrap" }, overflowX: { xs: "auto", sm: "visible" }, overflowY: { xs: "visible", sm: "auto" }, flex: 1 }}>
                            {timeBlocks.map((tb) => (
                                <Box
                                    key={tb.id}
                                    draggable
                                    onDragStart={() => handleDragStart(tb)}
                                    onDragEnd={handleDragEnd}
                                    sx={{
                                        p: { xs: 1, sm: 1 },
                                        border: "1px solid #ddd",
                                        borderLeft: `4px solid ${tb.color || "#262627ff"}`,
                                        borderRadius: 0,
                                        cursor: "grab",
                                        backgroundColor: "white",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: { xs: 0.5, sm: 1 },
                                        transition: "all 0.2s",
                                        minWidth: { xs: "140px", sm: "auto" },
                                        flex: { xs: "0 0 auto", sm: "1" },
                                        "&:hover": {
                                            borderColor: "#262627ff",
                                            borderLeftColor: tb.color || "#262627ff",
                                            backgroundColor: "#f9f9f9",
                                            transform: { xs: "translateY(-2px)", lg: "translateX(-2px)" },
                                            boxShadow: "2px 2px 8px rgba(0,0,0,0.1)",
                                        },
                                        "&:active": {
                                            cursor: "grabbing",
                                            visibility: "hidden",
                                        },
                                    }}
                                >
                                    <DragIndicator sx={{ color: "#999", fontSize: { xs: 16, sm: 18, md: 20 } }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography sx={{ fontSize: { xs: "11px", sm: "12px", md: "12px" }, fontWeight: 600, lineHeight: 1.4 }}>
                                            {formatTimeBlockLabel(tb)}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Paper>
            </Box>

            {/* Popover para asignar/editar horario */}
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "center",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "center",
                }}
                sx={{
                    "& .MuiPaper-root": {
                        borderRadius: 0,
                        border: "1px solid #ddd",
                        mt: 1,
                    },
                }}
            >
                <Box sx={{ p: 2, minWidth: 250 }}>
                    <Typography
                        sx={{
                            fontSize: { md: '25px', lg: '35px', xs: '28px' },
                fontFamily: 'Calibri, sans-serif',
                fontWeight: 'light',
                            mb: 2,
                            color: "#262627ff",
                        }}
                    >
                        Asignar Etiqueta Horaria
                    </Typography>

                    {timeBlocks.length === 0 ? (
                        <Typography sx={{ fontSize: "13px", color: "#666", mb: 2 }}>
                            No hay etiquetas creadas. Crea una etiqueta primero.
                        </Typography>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                            {timeBlocks.map((tb) => (
                                <Button
                                    key={tb.id}
                                    variant="outlined"
                                    onClick={() => handleAssignTimeBlock(tb.id)}
                                    sx={{
                                        justifyContent: "flex-start",
                                        textAlign: "left",
                                        borderColor: "#ddd",
                                        borderLeft: `4px solid ${tb.color || "#262627ff"}`,
                                        color: "#333",
                                        borderRadius: 0,
                                        textTransform: "none",
                                        fontSize: "12px",
                                        p: 1,
                                        "&:hover": {
                                            borderColor: "#262627ff",
                                            borderLeftColor: tb.color || "#262627ff",
                                            backgroundColor: "rgba(38, 38, 39, 0.04)",
                                        },
                                    }}
                                >
                                    <Box>
                                        {formatTimeBlockLabel(tb)}
                                    </Box>
                                </Button>
                            ))}
                        </Box>
                    )}
                </Box>

                {selectedCell && getSchedule(selectedCell.employeeId, selectedCell.date) && (
                    <Button
                        variant="outlined"
                        startIcon={<Clear />}
                        onClick={handleRemoveSchedule}
                        sx={{
                            position: "sticky",
                            bottom: 0,
                            left: "50%",
                            backgroundColor: "#b71c1c",
                            width: "100%",
                            mt: 2,
                            borderColor: "#d32f2f",
                            color: "white",
                            borderRadius: 0,
                            textTransform: "none",
                            fontSize: "13px",
                            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.22)",
                            "&:hover": {
                                borderColor: "#b71c1c",
                                backgroundColor: "rgba(230, 101, 101, 1)",
                            },
                        }}
                    >
                        Quitar Horario
                    </Button>
                )}
            </Popover>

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
        </>
    );
}
