"use client";

import { useState } from "react";
import {
    Box,
    Button,
    Typography,
    FormControlLabel,
    Checkbox,
    TextField,
    IconButton,
    Tooltip,
    Snackbar,
    Alert,
} from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/es";
import utc from "dayjs/plugin/utc";

import { Schedules } from "@/app/components/helpers";

interface Props {
    data: Schedules[];
    onChange: (data: Schedules[]) => void;
    onNext: () => void;
    onBack: () => void;
}

const daysMap: Record<string, string> = {
    monday: "Lunes",
    tuesday: "Martes",
    wednesday: "Miércoles",
    thursday: "Jueves",
    friday: "Viernes",
    saturday: "Sábado",
    sunday: "Domingo",
};

export default function StepSchedules({ data, onChange, onNext, onBack }: Props) {
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showErrorAlert, setShowErrorAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    //dayjs.locale("es");
    dayjs.extend(utc);

    const handleScheduleChange = (
        index: number,
        field: keyof Schedules,
        value: string | boolean
    ) => {
        setErrors({});
        const newData = [...data];
        if (field === "is_closed" && value === true) {
            // Si se marca como cerrado, limpiar horarios
            newData[index] = {
                ...newData[index],
                is_closed: true,
                morning_opening_time: "",
                morning_closing_time: "",
                afternoon_opening_time: "",
                afternoon_closing_time: "",
            };
        } else {
            newData[index] = {
                ...newData[index],
                [field]: value,
            };
        }
        onChange(newData);

        // Limpiar error
        const errorKey = `${newData[index].day}_${field}`;
        if (errors[errorKey]) {
            const newErrors = { ...errors };
            delete newErrors[errorKey];
            setErrors(newErrors);
        }
    };

    const validateSchedules = (): boolean => {
        const newErrors: { [key: string]: string } = {};

        data.forEach((schedule) => {
            if (!schedule.is_closed) {
                const mo = schedule.morning_opening_time;
                const mc = schedule.morning_closing_time;
                const ao = schedule.afternoon_opening_time;
                const ac = schedule.afternoon_closing_time;

                // Validar que si hay cierre debe haber apertura y viceversa
                if (mc && !mo) {
                    newErrors[`${schedule.day}_morning_opening_time`] =
                        "Falta hora de apertura";
                }
                if (!mc && mo) {
                    newErrors[`${schedule.day}_morning_closing_time`] =
                        "Falta hora de cierre";
                }
                if (ac && !ao) {
                    newErrors[`${schedule.day}_afternoon_opening_time`] =
                        "Falta hora de apertura";
                }
                if (!ac && ao) {
                    newErrors[`${schedule.day}_afternoon_closing_time`] =
                        "Falta hora de cierre";
                }

                if (mc && ao && mc >= ao) {
                    newErrors[`${schedule.day}_afternoon_opening_time`] =
                        "La apertura por la tarde debe ser posterior al cierre por la mañana";
                }

                // Validar que cierre sea posterior a apertura
                if (mo && mc && mo >= mc) {
                    newErrors[`${schedule.day}_morning_closing_time`] =
                        "El cierre debe ser posterior a la apertura";
                }
                if (ao && ac && ao >= ac) {
                    newErrors[`${schedule.day}_afternoon_closing_time`] =
                        "El cierre debe ser posterior a la apertura";
                }

                // Al menos un horario debe estar definido
                if (!mo && !mc && !ao && !ac) {
                    newErrors[`${schedule.day}_general`] =
                        "Debe establecer al menos un horario";
                }
            }
        });

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            setAlertMessage("Por favor, corrija los errores en los horarios antes de continuar.");
            setShowErrorAlert(true);
        }

        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateSchedules()) {
            onNext();
        }
    };

    const handleCopySchedule = (sourceIndex: number) => {
        const sourceSchedule = data[sourceIndex];
        const newData = data.map((schedule, index) => {
            if (index !== sourceIndex) {
                return {
                    ...schedule,
                    morning_opening_time: sourceSchedule.morning_opening_time,
                    morning_closing_time: sourceSchedule.morning_closing_time,
                    afternoon_opening_time: sourceSchedule.afternoon_opening_time,
                    afternoon_closing_time: sourceSchedule.afternoon_closing_time,
                    is_closed: sourceSchedule.is_closed,
                };
            }
            return schedule;
        });
        onChange(newData);
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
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
                    Horarios Laborales
                </Typography>

                <Typography
                    variant="body2"
                    sx={{ mb: 3, color: "#666", fontSize: "14px" }}
                >
                    Configure los horarios de apertura y cierre para cada día de la semana.
                    Puede dejar días sin horarios si está cerrado.
                </Typography>

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                    }}
                >
                    {data.map((schedule, index) => (
                        <Box
                            key={schedule.day}
                            sx={{
                                border: "1px solid #ddd",
                                padding: { xs: 1.5, sm: 2 },
                                backgroundColor: schedule.is_closed ? "#f5f5f5" : "white",
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    mb: 2,
                                    flexWrap: "wrap",
                                    gap: 1,
                                }}
                            >
                                <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: 600, fontSize: { xs: "14px", sm: "16px" } }}
                                >
                                    {daysMap[schedule.day]}
                                </Typography>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <Tooltip title="Copiar este horario a los demás días">
                                        <Button
                                            size="small"
                                            onClick={() => handleCopySchedule(index)}
                                            startIcon={<ContentCopy fontSize="small" />}
                                            sx={{
                                                color: "#262627ff",
                                                textTransform: "none",
                                                fontSize: { xs: "12px", sm: "13px" },
                                                "&:hover": {
                                                    bgcolor: "rgba(38, 38, 39, 0.08)",
                                                },
                                            }}
                                        >
                                            Copiar en todos los días
                                        </Button>
                                    </Tooltip>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={schedule.is_closed}
                                                onChange={(e) =>
                                                    handleScheduleChange(
                                                        index,
                                                        "is_closed",
                                                        e.target.checked
                                                    )
                                                }
                                                sx={{
                                                    "&.Mui-checked": {
                                                        color: "#262627ff",
                                                    },
                                                }}
                                            />
                                        }
                                        label={
                                            <Typography sx={{ fontSize: { xs: "13px", sm: "14px" } }}>
                                                Cerrado
                                            </Typography>
                                        }
                                    />
                                </Box>
                            </Box>

                            {!schedule.is_closed && (
                                <Box
                                    sx={{
                                        display: "flex",
                                        flexDirection: { xs: "column", sm: "column" },
                                        gap: 2,
                                    }}
                                >
                                    {/* Horario de mañana */}
                                    <Box>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                display: "block",
                                                mb: 1,
                                                fontWeight: 600,
                                                color: "#666",
                                                fontSize: { xs: "12px", sm: "13px" },
                                            }}
                                        >
                                            Mañana
                                        </Typography>
                                        <Box sx={{ display: "flex", gap: 1, flexDirection: { xs: "column", sm: "row" } }}>
                                            <TimePicker
                                                label="Apertura"
                                                value={
                                                    schedule.morning_opening_time
                                                        ? dayjs(
                                                            schedule.morning_opening_time,
                                                            "HH:mm"
                                                        )
                                                        : null
                                                }
                                                onChange={(newValue: Dayjs | null) => {
                                                    handleScheduleChange(
                                                        index,
                                                        "morning_opening_time",
                                                        newValue
                                                            ? newValue.format("HH:mm")
                                                            : ""
                                                    );
                                                }}
                                                ampm={false}
                                                slotProps={{
                                                    textField: {
                                                        size: "small",
                                                        error: !!errors[
                                                            `${schedule.day}_morning_opening_time`
                                                        ],
                                                        helperText:
                                                            errors[
                                                            `${schedule.day}_morning_opening_time`
                                                            ],
                                                        sx: {
                                                            flex: 1,
                                                            width: "100%",
                                                            "& .MuiOutlinedInput-root": {
                                                                borderRadius: 0,
                                                                height: "40px",
                                                                fontSize: { xs: "13px", sm: "14px" },

                                                            },
                                                            "& .MuiInputLabel-root": {
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                        },
                                                    },
                                                }}
                                            />
                                            <TimePicker
                                                label="Cierre"
                                                value={
                                                    schedule.morning_closing_time
                                                        ? dayjs(
                                                            schedule.morning_closing_time,
                                                            "HH:mm"
                                                        )
                                                        : null
                                                }
                                                onChange={(newValue: Dayjs | null) => {
                                                    handleScheduleChange(
                                                        index,
                                                        "morning_closing_time",
                                                        newValue
                                                            ? newValue.format("HH:mm")
                                                            : ""
                                                    );
                                                }}
                                                ampm={false}
                                                slotProps={{
                                                    textField: {
                                                        size: "small",
                                                        error: !!errors[
                                                            `${schedule.day}_morning_closing_time`
                                                        ],
                                                        helperText:
                                                            errors[
                                                            `${schedule.day}_morning_closing_time`
                                                            ],
                                                        sx: {
                                                            flex: 1,
                                                            width: "100%",
                                                            "& .MuiOutlinedInput-root": {
                                                                borderRadius: 0,
                                                                height: "40px",
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                            "& .MuiInputLabel-root": {
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                        },
                                                    },
                                                }}
                                            />
                                        </Box>
                                    </Box>

                                    {/* Horario de tarde */}
                                    <Box>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                display: "block",
                                                mb: 1,
                                                fontWeight: 600,
                                                color: "#666",
                                                fontSize: { xs: "12px", sm: "13px" },
                                            }}
                                        >
                                            Tarde
                                        </Typography>
                                        <Box sx={{ display: "flex", gap: 1, flexDirection: { xs: "column", sm: "row" } }}>
                                            <TimePicker
                                                label="Apertura"
                                                value={
                                                    schedule.afternoon_opening_time
                                                        ? dayjs(
                                                            schedule.afternoon_opening_time,
                                                            "HH:mm"
                                                        )
                                                        : null
                                                }
                                                onChange={(newValue: Dayjs | null) => {
                                                    handleScheduleChange(
                                                        index,
                                                        "afternoon_opening_time",
                                                        newValue
                                                            ? newValue.format("HH:mm")
                                                            : ""
                                                    );
                                                }}
                                                ampm={false}
                                                slotProps={{
                                                    textField: {
                                                        size: "small",
                                                        error: !!errors[
                                                            `${schedule.day}_afternoon_opening_time`
                                                        ],
                                                        helperText:
                                                            errors[
                                                            `${schedule.day}_afternoon_opening_time`
                                                            ],
                                                        sx: {
                                                            flex: 1,
                                                            width: "100%",
                                                            "& .MuiOutlinedInput-root": {
                                                                borderRadius: 0,
                                                                height: "40px",
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                            "& .MuiInputLabel-root": {
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                        },
                                                    },
                                                }}
                                            />
                                            <TimePicker
                                                label="Cierre"
                                                value={
                                                    schedule.afternoon_closing_time
                                                        ? dayjs(
                                                            schedule.afternoon_closing_time,
                                                            "HH:mm"
                                                        )
                                                        : null
                                                }
                                                onChange={(newValue: Dayjs | null) => {
                                                    handleScheduleChange(
                                                        index,
                                                        "afternoon_closing_time",
                                                        newValue
                                                            ? newValue.format("HH:mm")
                                                            : ""
                                                    );
                                                }}
                                                ampm={false}
                                                slotProps={{
                                                    textField: {
                                                        size: "small",
                                                        error: !!errors[
                                                            `${schedule.day}_afternoon_closing_time`
                                                        ],
                                                        helperText:
                                                            errors[
                                                            `${schedule.day}_afternoon_closing_time`
                                                            ],
                                                        sx: {
                                                            flex: 1,
                                                            width: "100%",
                                                            "& .MuiOutlinedInput-root": {
                                                                borderRadius: 0,
                                                                height: "40px",
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                            "& .MuiInputLabel-root": {
                                                                fontSize: { xs: "13px", sm: "14px" },
                                                            },
                                                        },
                                                    },
                                                }}
                                            />
                                        </Box>
                                    </Box>
                                </Box>
                            )}

                            {errors[`${schedule.day}_general`] && (
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "#d32f2f",
                                        mt: 1,
                                        display: "block",
                                        fontSize: "12px",
                                    }}
                                >
                                    {errors[`${schedule.day}_general`]}
                                </Typography>
                            )}
                        </Box>
                    ))}
                </Box>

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
                        }}
                    >
                        Atrás
                    </Button>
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
        </LocalizationProvider>
    );
}
