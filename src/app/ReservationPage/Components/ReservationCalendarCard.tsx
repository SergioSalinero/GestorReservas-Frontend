"use client";

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { Grid, Box, Button, Typography } from '@mui/material';
import { useRouter } from "next/navigation";
import Calendar from '@/app/ReservationPage/Components/ReservationCalendarComponent';
import AddIcon from "@mui/icons-material/Add";
import ArrowBack from '@mui/icons-material/ArrowBack';
import { Reservation, SpecialSchedules, Schedules, getStatusLabel } from '@/app/components/helpers';
import ReservationTable from './ReservationTable';
import { GET_SCHEDULES, GET_SPECIAL_SCHEDULES } from '@/app/utils/config';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { getMadridDateKey } from '@/app/utils/datetime';

interface Props {
    reservationsArray?: Reservation[] | null,
    storedToken: string,
    onClose: () => void,
    onEditReservation?: (reservation: Reservation) => void,
    onReservationUpdated?: () => Promise<void>,
}

export default function CalendarPageClient({ reservationsArray, storedToken, onClose, onEditReservation, onReservationUpdated }: Props) {
    dayjs.locale('es');
    const [selectedDay, setSelectedDay] = useState<Date>(new Date());
    const [reservedDates, setReservedDates] = useState<Date[]>([]);
    const [specialSchedules, setSpecialSchedules] = useState<SpecialSchedules[]>([]);
    const [schedules, setSchedules] = useState<Schedules[]>([]);

    const router = useRouter();


    const handlePrevMonth = () => {
        const newDate = new Date(selectedDay);
        newDate.setMonth(newDate.getMonth() - 1);
        setSelectedDay(newDate);
    };

    const handleNextMonth = () => {
        const newDate = new Date(selectedDay);
        newDate.setMonth(newDate.getMonth() + 1);
        setSelectedDay(newDate);
    };

    useEffect(() => {
        const uniqueDateKeys = Array.from(
            new Set(
                (reservationsArray ?? [])
                    .map((res: any) => getMadridDateKey(res.initial_datetime))
                    .filter((dateKey): dateKey is string => !!dateKey)
            )
        );

        const uniqueDates = uniqueDateKeys.map((dateKey) => new Date(`${dateKey}T00:00:00`));

        setReservedDates(uniqueDates);
    }, [reservationsArray]);

    useEffect(() => {
        const fetchCalendarData = async () => {
            try {
                const response = await fetch(GET_SCHEDULES, {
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
                    const data = await response.json();

                    const schedulesData = data.schedulesData;
                    setSchedules(schedulesData);
                }
            } catch (error) {
                console.error("Error fetching reservations:", error);
            }
        };

        const fetchSpecialSchedules = async () => {
            try {
                const response = await fetch(GET_SPECIAL_SCHEDULES, {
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
                    const data = await response.json();

                    const specialSchedulesData = data.specialSchedulesData;
                    setSpecialSchedules(specialSchedulesData);
                }
            } catch (error) {
                console.error("Error fetching special schedules:", error);
            }
        };

        fetchCalendarData();
        fetchSpecialSchedules();
    }, []);

    const handleDayClick = (date: Date) => {
        setSelectedDay(date);
        //fetchCalendarData();
    };

    // Filtrar reservas para el día seleccionado
    const reservationsForSelectedDay = useMemo(() => {
        if (!reservationsArray || !selectedDay) return [];

        const selectedDateKey = dayjs(selectedDay).format('YYYY-MM-DD');

        return reservationsArray.filter(reservation => {
            return getMadridDateKey(reservation.initial_datetime) === selectedDateKey;
        });
    }, [reservationsArray, selectedDay]);


    return (
        <Suspense fallback={<div>Cargando calendario...</div>}>
            <Box
                sx={{
                    backgroundColor: 'white',
                    width: '100%',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    height: { xs: '92dvh', sm: '94dvh', md: '100%' },
                    maxHeight: { xs: '92dvh', sm: '94dvh', md: '100%' },
                }}
            >
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 1000,
                        backgroundColor: 'white',
                        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.22)",
                        padding: { xs: '6px', sm: '8px', md: '16px' },
                        paddingBottom: { xs: '8px', sm: '12px', md: '16px' },
                        marginBottom: 0,
                    }}
                >
                    <Box display="flex" alignItems="center" gap={2}>
                        <Button
                            variant="outlined"
                            onClick={() => { onClose(); }}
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
                            <ArrowBack sx={{ fontSize: { xs: 14, sm: 16, md: 20 } }} />
                        </Button>

                        <Typography
                            variant="h6"
                            sx={{
                                fontSize: { md: '35px', lg: '35px', xs: '28px' },
                                fontFamily: 'Calibri, sans-serif',
                                fontWeight: 'light',
                            }}
                        >
                            Calendario de reservas
                        </Typography>
                    </Box>
                </Box>

                <Grid
                    container
                    spacing={{ xs: 2, sm: 3, md: 4 }}
                    sx={{
                        backgroundColor: "#f8f9fa",
                    }}
                >
                    <Grid
                        size={{ xs: 12, md: 7.2 }}
                        sx={{ display: 'flex', flexDirection: 'column' }}
                    >
                        <Calendar
                            selectedDay={selectedDay}
                            onPrevMonth={handlePrevMonth}
                            onNextMonth={handleNextMonth}
                            onDayClick={handleDayClick}
                            reservedDates={reservedDates}
                            specialSchedules={specialSchedules}
                            schedules={schedules}
                        />
                    </Grid>

                    <Grid
                        size={{ xs: 12, md: 4.8 }}
                        sx={{
                            p: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            backgroundColor: 'white',
                            boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
                            "&:hover": {
                                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)"
                            }
                        }}
                    >
                        <Box
                            mt={{ xs: 1, sm: 2, md: 3 }}
                        >
                            <Box
                                display="flex"
                                alignItems="center"
                                justifyContent="space-between"
                                sx={{ mb: { xs: 1, sm: 1.5, md: 2 } }}
                            >
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => {
                                        // Crear reserva para el día seleccionado
                                        const newReservation = {
                                            id: "",
                                            name: "",
                                            phone_number: 0,
                                            service_name: "",
                                            employee_name: "",
                                            initial_datetime: dayjs(selectedDay).format('YYYY-MM-DD') + 'T09:00:00',
                                            final_datetime: dayjs(selectedDay).format('YYYY-MM-DD') + 'T10:00:00',
                                            status: "confirmed" as const,
                                            created_at: "",
                                            updated_at: "",
                                            local_id: "",
                                            customer_id: "",
                                            service_id: "",
                                            employee_id: ""
                                        };
                                        onEditReservation && onEditReservation(newReservation);
                                    }}
                                    sx={{
                                        borderColor: '#333333',
                                        color: '#333333',
                                        borderRadius: 0,
                                        textTransform: 'none',
                                        fontSize: { xs: '10px', sm: '11px', md: '12px' },
                                        minHeight: { xs: '28px', sm: '30px', md: '32px' },
                                        px: { xs: 1, sm: 1.5 },
                                        '&:hover': {
                                            borderColor: '#333333',
                                            backgroundColor: '#f5f5f5',
                                        }
                                    }}
                                >
                                    <AddIcon sx={{ fontSize: { xs: '16px', sm: '18px', md: '20px' } }} />
                                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                                        Nueva reserva
                                    </Box>
                                    <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                                        Nueva
                                    </Box>
                                </Button>
                            </Box>

                            <Box
                                sx={{
                                    maxHeight: {
                                        xs: 'calc(100vh - 280px)',
                                        sm: 'calc(100vh - 300px)',
                                        md: 'calc(100vh - 350px)'
                                    },
                                    overflowY: 'auto',
                                    border: '1px solid #d0d0d0',
                                }}
                            >
                                <ReservationTable
                                    data={reservationsForSelectedDay}
                                    selectedIds={[]}
                                    onSelectionChange={() => { }}
                                    onEditReservation={onEditReservation}
                                    showCheckboxes={false}
                                />
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

            </Box>
        </Suspense>
    );
};
