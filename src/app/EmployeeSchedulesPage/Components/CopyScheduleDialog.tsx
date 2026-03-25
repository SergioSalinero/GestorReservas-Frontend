"use client";

import { useState } from "react";
import {
    Box,
    Dialog,
    DialogContent,
    Typography,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    Snackbar,
    CircularProgress,
} from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import dayjs, { Dayjs } from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { useRouter } from "next/navigation";

import { Employee, EmployeeSchedules } from "@/app/components/helpers";
import { POST_COPY_WEEK_EMPLOYEE_SCHEDULES } from "@/app/utils/config";

dayjs.extend(isoWeek);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

interface Props {
    open: boolean;
    onClose: () => void;
    viewType: "week" | "month";
    currentDate: Dayjs;
    employees: Employee[];
    schedules: EmployeeSchedules[];
    onSchedulesCopy: (newSchedules: EmployeeSchedules[]) => void;
    storedToken: string;
}

export default function CopyScheduleDialog({
    open,
    onClose,
    viewType,
    currentDate,
    employees,
    schedules,
    onSchedulesCopy,
    storedToken,
}: Props) {
    const [sourcePeriod, setSourcePeriod] = useState<number>(0);
    const [targetPeriods, setTargetPeriods] = useState<number[]>([]);
    const [alertMessage, setAlertMessage] = useState("");
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const router = useRouter();

    // Generar lista de períodos disponibles (semanas o meses)
    const getAvailablePeriods = () => {
        const periods = [];
        const unit = viewType === "week" ? "week" : "month";

        if (viewType === "week") {
            // Para semanas: mostrar todas las semanas del año actual
            const startOfYear = currentDate.startOf('year').startOf('isoWeek');
            const endOfYear = currentDate.endOf('year').endOf('isoWeek');
            
            // Calcular cuántas semanas hay desde el inicio del año hasta la fecha actual
            const weeksFromStart = currentDate.startOf('isoWeek').diff(startOfYear, 'week');
            
            // Calcular cuántas semanas totales hay en el año
            const totalWeeks = endOfYear.diff(startOfYear, 'week') + 1;
            
            // Generar todas las semanas del año
            for (let i = 0; i < totalWeeks; i++) {
                const weekDate = startOfYear.add(i, 'week');
                const startOfWeek = weekDate.startOf('isoWeek');
                const endOfWeek = weekDate.endOf('isoWeek');
                const offset = i - weeksFromStart;
                
                periods.push({
                    value: offset,
                    label: `${startOfWeek.format("D MMM")} - ${endOfWeek.format("D MMM YYYY")}`,
                    isCurrent: offset === 0,
                });
            }
        } else {
            // Para meses: mantener un rango razonable
            const range = { past: -3, future: 6 };
            
            for (let i = range.past; i <= range.future; i++) {
                const periodDate = currentDate.add(i, unit);
                periods.push({
                    value: i,
                    label: periodDate.format("MMMM YYYY"),
                    isCurrent: i === 0,
                });
            }
        }
        
        return periods;
    };

    const periods = getAvailablePeriods();

    const handleCopy = async () => {
        setIsSaving(true);

        if (targetPeriods.length === 0) {
            alert(`Seleccione al menos un${viewType === "week" ? "a semana" : " mes"} de destino`);
            return;
        }

        const unit = viewType === "week" ? "week" : "month";
        const sourceStartDate = viewType === "week"
            ? currentDate.add(sourcePeriod, unit).startOf("isoWeek")
            : currentDate.add(sourcePeriod, unit).startOf("month");
        const sourceEndDate = viewType === "week"
            ? currentDate.add(sourcePeriod, unit).endOf("isoWeek")
            : currentDate.add(sourcePeriod, unit).endOf("month");

        // Obtener horarios del período origen
        const sourceSchedules = schedules.filter((s) => {
            const scheduleDate = dayjs(s.date);
            return (
                scheduleDate.isSameOrAfter(sourceStartDate, "day") &&
                scheduleDate.isSameOrBefore(sourceEndDate, "day")
            );
        });

        // Usar TODOS los empleados activos, no solo los que tienen horarios
        const allActiveEmployees = employees.filter(emp => emp.is_active);

        // Acumular todos los horarios creados exitosamente
        const allNewSchedules: EmployeeSchedules[] = [];
        let successCount = 0;
        let errorCount = 0;

        // Procesar cada período de destino de forma secuencial
        for (const periodOffset of targetPeriods) {
            const targetStartDate = viewType === "week"
                ? currentDate.add(periodOffset, unit).startOf("isoWeek")
                : currentDate.add(periodOffset, unit).startOf("month");

            // Generar todos los días del período de destino
            const daysInPeriod = viewType === "week" ? 7 : currentDate.add(periodOffset, unit).daysInMonth();
            
            // Crear horarios para este período específico
            const periodSchedules: EmployeeSchedules[] = [];

            // Para TODOS los empleados activos
            allActiveEmployees.forEach((employee) => {
                // Generar todos los días del período
                for (let dayIndex = 0; dayIndex < daysInPeriod; dayIndex++) {
                    const targetDate = viewType === "week"
                        ? targetStartDate.add(dayIndex, 'day')
                        : targetStartDate.add(dayIndex, 'day');

                    const dayOfWeek = targetDate.day();
                    const dayOfMonth = targetDate.date();

                    // Buscar si existe un horario en la semana origen para este día de la semana/mes
                    const sourceSchedule = sourceSchedules.find((s) => {
                        if (viewType === "week") {
                            return s.employee_id === employee.id && dayjs(s.date).day() === dayOfWeek;
                        } else {
                            return s.employee_id === employee.id && dayjs(s.date).date() === dayOfMonth;
                        }
                    });

                    if (sourceSchedule) {
                        // Si existe horario en origen, copiarlo
                        periodSchedules.push({
                            ...sourceSchedule,
                            id: `${Date.now()}-${Math.random()}`,
                            date: targetDate.format("YYYY-MM-DD"),
                            created_at: new Date().toISOString(),
                            updated_at: new Date().toISOString(),
                        });
                    } else {
                        // Si no existe horario en origen, enviar un registro vacío para ese día
                        periodSchedules.push({
                            id: `${Date.now()}-${Math.random()}`,
                            employee_id: employee.id,
                            time_block_id: null,
                            date: targetDate.format("YYYY-MM-DD"),
                            morning_opening_time: null,
                            morning_closing_time: null,
                            afternoon_opening_time: null,
                            afternoon_closing_time: null,
                            created_at: new Date().toISOString(),
                            updated_at: new Date().toISOString(),
                        });
                    }
                }
            });

            // Enviar petición para este período específico
            if (periodSchedules.length > 0) {
                try {
                    const response = await fetch(POST_COPY_WEEK_EMPLOYEE_SCHEDULES, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${storedToken}`,
                        },
                        body: JSON.stringify({
                            employeeSchedulesData: periodSchedules
                        })
                    });

                    if (response.status === 401) {
                        router.push('/LoginPage');
                        return;
                    }

                    if (!response.ok) {
                        errorCount++;
                        console.error(`Error al copiar ${viewType === "week" ? "semana" : "mes"} ${periodOffset}`);
                    } else {
                        const data = await response.json();
                        const employeeSchedulesData = data.employeeSchedulesData;

                        // Acumular los horarios creados
                        for (const schedule of employeeSchedulesData) {
                            allNewSchedules.push(schedule);
                        }
                        successCount++;
                    }
                } catch (error) {
                    errorCount++;
                    console.error(`Error al copiar ${viewType === "week" ? "semana" : "mes"} ${periodOffset}:`, error);
                }
            }
        }

        // Mostrar resultado final
        if (successCount > 0) {
            onSchedulesCopy(allNewSchedules);
            
            if (errorCount > 0) {
                setAlertMessage(`Se copiaron ${successCount} ${viewType === "week" ? "semanas" : "meses"} exitosamente. ${errorCount} ${viewType === "week" ? "semanas" : "meses"} fallaron.`);
                setShowErrorAlert(true);
            } else {
                setAlertMessage(`Se copiaron ${allNewSchedules.length} horarios exitosamente en ${successCount} ${viewType === "week" ? "semanas" : "meses"}`);
                setShowSuccessAlert(true);
            }

            setIsSaving(false);
            handleClose();
        } else if (errorCount > 0) {
            setAlertMessage("Error al copiar los horarios");
            setShowErrorAlert(true);
        } else {
            setAlertMessage(`No se copiaron horarios`);
            setShowErrorAlert(true);
        }
    };

    const handleClose = () => {
        setSourcePeriod(0);
        setTargetPeriods([]);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            sx={{
                "& .MuiDialog-paper": {
                    borderRadius: 0,
                },
            }}
        >
            <DialogContent sx={{ p: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                    <Typography
                        variant="h6"
                        sx={{
                            fontSize: { md: '35px', lg: '35px', xs: '28px' },
                fontFamily: 'Calibri, sans-serif',
                fontWeight: 'light',
                            color: "#262627ff",
                        }}
                    >
                        Copiar Horarios Entre {viewType === "week" ? "Semanas" : "Meses"}
                    </Typography>
                </Box>

                <Alert severity="info" sx={{ mb: 3, borderRadius: 0 }}>
                    Esta herramienta permite copiar todos los horarios de {viewType === "week" ? "una semana" : "un mes"} a {viewType === "week" ? "otras semanas" : "otros meses"} seleccionado{viewType === "week" ? "s" : "s"}.
                </Alert>

                <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>{viewType === "week" ? "Semana" : "Mes"} de origen</InputLabel>
                    <Select
                        value={sourcePeriod}
                        onChange={(e) => setSourcePeriod(Number(e.target.value))}
                        label={`${viewType === "week" ? "Semana" : "Mes"} de origen`}
                        sx={{
                            borderRadius: 0,
                        }}
                    >
                        {periods.map((period) => (
                            <MenuItem key={period.value} value={period.value}>
                                {period.label} {period.isCurrent && "(Actual)"}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>{viewType === "week" ? "Semanas" : "Meses"} de destino</InputLabel>
                    <Select
                        multiple
                        value={targetPeriods}
                        onChange={(e) => {
                            const value = e.target.value as number[];
                            setTargetPeriods(value.filter((v) => v !== sourcePeriod));
                        }}
                        label={`${viewType === "week" ? "Semanas" : "Meses"} de destino`}
                        renderValue={(selected) =>
                            `${selected.length} ${viewType === "week" ? "semana" : "mes"}${selected.length !== 1 ? (viewType === "week" ? "s" : "es") : ""} seleccionada${selected.length !== 1 ? "s" : ""
                            }`
                        }
                        sx={{
                            borderRadius: 0,
                        }}
                        MenuProps={{
                            PaperProps: {
                                style: {
                                    maxHeight: 400,
                                },
                            },
                        }}
                    >
                        {periods
                            .filter((period) => period.value !== sourcePeriod)
                            .map((period) => (
                                <MenuItem 
                                    key={period.value} 
                                    value={period.value}
                                    sx={{
                                        '&.Mui-selected': {
                                            backgroundColor: '#262627ff',
                                            color: 'white',
                                            '&:hover': {
                                                backgroundColor: '#494950ff',
                                            },
                                        },
                                    }}
                                >
                                    {period.label} {period.isCurrent && "(Actual)"}
                                </MenuItem>
                            ))}
                    </Select>
                </FormControl>

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 2,
                    }}
                >
                    <Button
                        variant="outlined"
                        onClick={handleClose}
                        sx={{
                            borderColor: "#262627ff",
                            color: "#262627ff",
                            borderRadius: 0,
                            textTransform: "none",
                            "&:hover": {
                                borderColor: "#494950ff",
                                backgroundColor: "rgba(0, 0, 0, 0.04)",
                            },
                        }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleCopy}
                        disabled={targetPeriods.length === 0 || isSaving}
                        startIcon={isSaving ? <CircularProgress size={20} /> : <ContentCopy />}
                        sx={{
                            backgroundColor: "#262627ff",
                            color: "white",
                            borderRadius: 0,
                            textTransform: "none",
                            "&:hover": {
                                backgroundColor: "#494950ff",
                            },
                            "&:disabled": {
                                backgroundColor: "#ccc",
                                color: "#666",
                            },
                        }}
                    >
                        Copiar Horarios
                    </Button>
                </Box>
            </DialogContent>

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

        </Dialog>
    );
}
