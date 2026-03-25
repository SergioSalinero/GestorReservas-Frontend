"use client";

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import EventIcon from '@mui/icons-material/Event';
import { Schedules, SpecialSchedules } from '@/app/components/helpers';
import { GET_SCHEDULES, GET_SPECIAL_SCHEDULES } from '@/app/utils/config';
import CustomSchedules from '@/app/SchedulesPage/Components/Schedules';
import CustomSpecialSchedules from '@/app/SchedulesPage/Components/SpecialSchedules';
import Footer from "@/app/components/Footer";
import dayjs from 'dayjs';
import 'dayjs/locale/es';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`schedules-tabpanel-${index}`}
      aria-labelledby={`schedules-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `schedules-tab-${index}`,
    'aria-controls': `schedules-tabpanel-${index}`,
  };
}

export default function SchedulesPageClient() {
  const [schedules, setSchedules] = useState<Schedules[]>([]);
  const [specialSchedules, setSpecialSchedules] = useState<SpecialSchedules[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [token, setToken] = useState('');

  const router = useRouter();
  let storedToken: string | null = null;

  dayjs.locale('es');

  // Cargar datos iniciales
  useEffect(() => {
    const loadData = async () => {
      try {
        storedToken = localStorage.getItem('accessToken');

        if (!storedToken) {
          router.push('/LoginPage');
          return;
        }

        setToken(storedToken);

        // Cargar horarios laborales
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
          // Cargar horarios especiales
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
            if (schedulesResponse.ok) {
              const schedulesData = await schedulesResponse.json();
              setSchedules(schedulesData.schedulesData || []);
            }

            if (specialSchedulesResponse.ok) {
              const specialSchedulesData = await specialSchedulesResponse.json();
              setSpecialSchedules(specialSchedulesData.specialSchedulesData || []);
            }
          }
        }
      } catch (error) {
        console.error('Error loading schedules:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [router]);


  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{

        overflowX: "hidden",
        width: "100%",
        boxSizing: "border-box",
        minHeight: { xs: 'calc(100vh - 120px)', sm: 'auto' },
      }}
    >
      {/* Contenido con Pestañas */}
      <Paper
        sx={{
          borderRadius: 0,
          //p: { xs: 0.5, sm: 1.5 },
          mt: { xs: 1, sm: 2, md: 3 },
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
          "&:hover": {
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)"
          }
        }}
      >
        {/* Pestañas */}
        <Box sx={{
          backgroundColor: '#fff',
        }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="pestañas de horarios"
            sx={{
              '& .MuiTab-root': {
                color: '#666',
                textTransform: 'none',
                fontSize: { xs: '14px', sm: '15px' },
                minHeight: { xs: '48px', sm: '45px' },
                '&.Mui-selected': {
                  color: '#333333',
                  fontWeight: 600,
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#333333',
                height: '3px',
              },
            }}
          >
            <Tab
              icon={<CalendarTodayIcon sx={{ fontSize: 20 }} />}
              iconPosition="start"
              label="Horarios Laborales"
              {...a11yProps(0)}
              sx={{
                gap: 1,
                flexDirection: { xs: 'column', sm: 'row' },
                '& .MuiTab-iconWrapper': {
                  mb: { xs: 0.5, sm: 0 }
                }
              }}
            />
            <Tab
              icon={<EventIcon sx={{ fontSize: 20 }} />}
              iconPosition="start"
              label="Horarios Especiales"
              {...a11yProps(1)}
              sx={{
                gap: 1,
                flexDirection: { xs: 'column', sm: 'row' },
                '& .MuiTab-iconWrapper': {
                  mb: { xs: 0.5, sm: 0 }
                }
              }}
            />
          </Tabs>
        </Box>
      </Paper>

      <Box
        sx={{
          backgroundColor: 'transparent',
        }}
      >
        {/* Panel de Horarios Laborales */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
            <CustomSchedules
              schedules={schedules}
              storedToken={token}
            />
          </Box>
        </TabPanel>

        {/* Panel de Horarios Especiales */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
            <CustomSpecialSchedules
              specialSchedules={specialSchedules}
              storedToken={token}
            />
          </Box>
        </TabPanel>
      </Box>

      <Footer />
    </Box>
  );
}