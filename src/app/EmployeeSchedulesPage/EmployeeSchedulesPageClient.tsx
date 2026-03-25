"use client";

import { useState, useEffect } from "react";
import {
    Box,
    CircularProgress,
    Alert,
} from "@mui/material";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/es";
import isoWeek from "dayjs/plugin/isoWeek";
import weekOfYear from "dayjs/plugin/weekOfYear";
import { useRouter } from "next/navigation";

import { Employee, EmployeeSchedules, TimeBlocks, Schedules, SpecialSchedules } from "@/app/components/helpers";
import {
    GET_EMPLOYEES,
    GET_EMPLOYEE_SCHEDULES,
    GET_TIME_BLOCKS,
    GET_SCHEDULES,
    GET_SPECIAL_SCHEDULES,
} from "@/app/utils/config";
import ScheduleGrid from "@/app/EmployeeSchedulesPage/Components/ScheduleGrid";
import TimeBlocksDialog from "@/app/EmployeeSchedulesPage/Components/TimeBlocksDialog";
import CopyScheduleDialog from "@/app/EmployeeSchedulesPage/Components/CopyScheduleDialog";
import Footer from "@/app/components/Footer";

dayjs.extend(isoWeek);
dayjs.extend(weekOfYear);
dayjs.locale("es");

type ViewType = "week" | "month";

export default function EmployeeSchedulesPageClient() {
    const [viewType, setViewType] = useState<ViewType>("week");
    const [currentDate, setCurrentDate] = useState<Dayjs>(dayjs());
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [schedules, setSchedules] = useState<EmployeeSchedules[]>([]);
    const [timeBlocks, setTimeBlocks] = useState<TimeBlocks[]>([]);
    const [localSchedules, setLocalSchedules] = useState<Schedules[]>([]);
    const [specialSchedules, setSpecialSchedules] = useState<SpecialSchedules[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [timeBlocksDialogOpen, setTimeBlocksDialogOpen] = useState(false);
    const [copyScheduleDialogOpen, setCopyScheduleDialogOpen] = useState(false);
    const [token, setToken] = useState('');
    let storedToken: string | null = null;

    const router = useRouter();

    useEffect(() => {
        storedToken = localStorage.getItem('accessToken');

        if (!storedToken) {
            router.push('/LoginPage');
            return;
        }

        setToken(storedToken);

    }, []);

    useEffect(() => {
}, [schedules]);

    useEffect(() => {
        if (!token) return;

        const fetchEmployees = async () => {
            try {
                const response = await fetch(GET_EMPLOYEES, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                    cache: "no-store"
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                }
                else {
                    const data = await response.json();
                    if (data.employeesData) {
                        setEmployees(data.employeesData || []);
                    }
                }
            } catch (err) {
                console.error('Error fetching employees:', err);
            }
        }

        const fetchTimeBlocks = async () => {
            try {
                const response = await fetch(GET_TIME_BLOCKS, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                    cache: "no-store"
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                }
                else {
                    const data = await response.json();

                    if (data.timeBlocksData) {
                        setTimeBlocks(data.timeBlocksData || []);
                    }
                }
            } catch (err) {
                console.error('Error fetching time blocks:', err);
            }
        }

        const fetchEmployeeSchedules = async () => {
            try {
                const response = await fetch(GET_EMPLOYEE_SCHEDULES, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                    cache: "no-store"
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                }
                else {
                    const data = await response.json();

                    if (data.employeeSchedulesData) {
                        setSchedules(data.employeeSchedulesData || []);
                    }
                }
            } catch (err) {
                console.error('Error fetching time blocks:', err);
            }
        }

        const fetchLocalSchedules = async () => {
            try {
                const response = await fetch(GET_SCHEDULES, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                    cache: "no-store"
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                }
                else {
                    const data = await response.json();

                    if (data.schedulesData) {
                        setLocalSchedules(data.schedulesData || []);
                    }
                }
            } catch (err) {
                console.error('Error fetching local schedules:', err);
            }
        }

        const fetchSpecialSchedules = async () => {
            try {
                const response = await fetch(GET_SPECIAL_SCHEDULES, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                    cache: "no-store"
                });

                if (response.status === 401) {
                    router.push('/LoginPage');
                }
                else {
                    const data = await response.json();

                    if (data.specialSchedulesData) {
                        setSpecialSchedules(data.specialSchedulesData || []);
                    }
                }
            } catch (err) {
                console.error('Error fetching special schedules:', err);
            }
        }

        setLoading(true);
        setError(null);

        fetchEmployees();
        fetchTimeBlocks();
        fetchEmployeeSchedules();
        fetchLocalSchedules();
        fetchSpecialSchedules();

        setLoading(false);
    }, [currentDate, viewType, token]);

    const handlePreviousPeriod = () => {
        if (viewType === "week") {
            setCurrentDate(currentDate.subtract(1, "week"));
        } else {
            setCurrentDate(currentDate.subtract(1, "month"));
        }
    };

    const handleNextPeriod = () => {
        if (viewType === "week") {
            setCurrentDate(currentDate.add(1, "week"));
        } else {
            setCurrentDate(currentDate.add(1, "month"));
        }
    };

    const handleToday = () => {
        setCurrentDate(dayjs());
    };

    const handleCopySchedules = (newSchedules: EmployeeSchedules[]) => {
        setSchedules([...schedules, ...newSchedules]);
    };

    if (loading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "400px",
                }}
            >
                <CircularProgress sx={{ color: "#262627ff" }} />
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 0.5, sm: 1.5 }, }}>
            {error && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: 0 }}>
                    {error}
                </Alert>
            )}

            <Box
                sx={{
                    p: { xs: 2, sm: 1 },
                    backgroundColor: 'white',
                    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
                    "&:hover": {
                        boxShadow: "0 8px 25px rgba(0, 0, 0, 0.1)",
                    },
                }}
            >
                {/* Schedule Grid */}
                <ScheduleGrid
                    viewType={viewType}
                    currentDate={currentDate}
                    employees={employees}
                    schedules={schedules}
                    timeBlocks={timeBlocks}
                    localSchedules={localSchedules}
                    specialSchedules={specialSchedules}
                    onScheduleChange={setSchedules}
                    onViewTypeChange={(newView) => setViewType(newView)}
                    onPreviousPeriod={handlePreviousPeriod}
                    onNextPeriod={handleNextPeriod}
                    onToday={handleToday}
                    onOpenTimeBlocksDialog={() => setTimeBlocksDialogOpen(true)}
                    onOpenCopyScheduleDialog={() => setCopyScheduleDialogOpen(true)}
                    storedToken={token}
                />
            </Box>

            {/* Time Blocks Dialog */}
            <TimeBlocksDialog
                open={timeBlocksDialogOpen}
                onClose={() => setTimeBlocksDialogOpen(false)}
                timeBlocks={timeBlocks}
                schedules={schedules}
                onTimeBlocksChange={setTimeBlocks}
                storedToken={token}
            />

            {/* Copy Schedule Dialog */}
            <CopyScheduleDialog
                open={copyScheduleDialogOpen}
                onClose={() => setCopyScheduleDialogOpen(false)}
                viewType={viewType}
                currentDate={currentDate}
                employees={employees}
                schedules={schedules}
                onSchedulesCopy={handleCopySchedules}
                storedToken={token}
            />

            <Footer />
        </Box>
    );
}
