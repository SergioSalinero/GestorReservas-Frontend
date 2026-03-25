// app/components/Filters.tsx
"use client";
import React, { useEffect } from "react";
import { Box, TextField, MenuItem, Button, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/es";
import utc from "dayjs/plugin/utc";

interface Props {
  statusFilter: "all" | "confirmed" | "cancelled";
  onStatusChange: (value: "all" | "confirmed" | "cancelled") => void;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  onStartDateChange: (date: Dayjs | null) => void;
  onEndDateChange: (date: Dayjs | null) => void;
}

export default function Filters({
  statusFilter,
  onStatusChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: Props) {

  dayjs.extend(utc);

  return (
    <Box
      sx={{
        backgroundColor: 'white',
        padding: { xs: '12px', sm: '16px', md: '20px' },
        width: '100%',
        boxSizing: 'border-box',
        borderTop: '1px solid black',
      }}
    >
      <Box
        display="flex"
        flexDirection="column"
        gap={2}
        width="100%"
      >
        <Box
          display="flex"
          gap={{ xs: 2, sm: 2, md: 3 }}
          flexDirection={{ xs: 'column', sm: 'column', lg: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'stretch', lg: 'flex-start' }}
          width="100%"
        >
          <Box
            display="flex"
            alignItems="center"
            gap={1}
            minWidth={{ xs: '100%', sm: 'auto' }}
            maxWidth={{ lg: '200px' }}
          >
            <Typography
              variant="body2"
              sx={{
                fontSize: { xs: '14px', sm: '14px' }
              }}
            >
              Estado:
            </Typography>
            <TextField
              select
              variant="outlined"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value as any)}
              sx={{
                flex: 1,
                minWidth: { xs: '120px', sm: '140px' },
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
              <MenuItem value="all">Todas</MenuItem>
              <MenuItem value="confirmed">Confirmadas</MenuItem>
              <MenuItem value="cancelled">Canceladas</MenuItem>
            </TextField>
          </Box>

          {/* Fechas */}
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <Box
              display="flex"
              gap={{ xs: 2, sm: 2 }}
              flexDirection={{ xs: 'column', md: 'row' }}
              flex={{ lg: 1 }}
              width="100%"
              sx={{
                overflow: 'hidden',
                boxSizing: 'border-box'
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                gap={1}
                flex={1}
                width="100%"
                sx={{
                  minWidth: 0, // Permite que el contenedor se encoja
                  overflow: 'hidden'
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: { xs: '14px', sm: '14px' },
                    flexShrink: 0 // Evita que el label se encoja
                  }}
                >
                  Desde:
                </Typography>
                <DatePicker
                  value={startDate}
                  onChange={onStartDateChange}
                  format="DD/MM/YYYY"
                  sx={{
                    flex: 1,
                    minWidth: 0, // Permite que se encoja si es necesario
                    maxWidth: '100%',
                    width: '100%'
                  }}
                  slotProps={{
                    textField: {
                      size: "small",
                      variant: "outlined",
                      fullWidth: true,
                      sx: {
                        minWidth: 0,
                        width: '100%',
                        '& .MuiOutlinedInput-root': {
                          height: '35px',
                          minWidth: 0,
                          width: '100%',
                          '& input': {
                            fontSize: { xs: '14px', sm: '14px' },
                            padding: '8px 12px'
                          },
                          '& fieldset': {
                            borderWidth: '1px',
                            borderRadius: 0,
                            borderColor: 'black'
                          },
                          '&:hover fieldset': {
                            borderWidth: '2px',
                            borderColor: 'black',
                          },
                          '&.Mui-focused fieldset': {
                            borderWidth: '2px',
                            borderColor: 'black',
                          },
                        }
                      }
                    }
                  }}
                />
              </Box>

              <Box
                display="flex"
                alignItems="center"
                gap={1}
                flex={1}
                width="100%"
                sx={{
                  minWidth: 0,
                  overflow: 'hidden'
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    ml: 2,
                    fontSize: { xs: '14px', sm: '14px' },
                    flexShrink: 0 // Evita que el label se encoja
                  }}
                >
                  Hasta:
                </Typography>
                <DatePicker
                  value={endDate}
                  onChange={onEndDateChange}
                  format="DD/MM/YYYY"
                  sx={{
                    flex: 1,
                    minWidth: 0, // Permite que se encoja si es necesario
                    maxWidth: '100%',
                    width: '100%'
                  }}
                  slotProps={{
                    textField: {
                      size: "small",
                      variant: "outlined",
                      fullWidth: true,
                      sx: {
                        minWidth: 0,
                        width: '100%',
                        '& .MuiOutlinedInput-root': {
                          height: '35px',
                          minWidth: 0,
                          width: '100%',
                          '& input': {
                            fontSize: { xs: '14px', sm: '14px' },
                            padding: '8px 12px'
                          },
                          '& fieldset': {
                            borderWidth: '1px',
                            borderRadius: 0,
                            borderColor: 'black'
                          },
                          '&:hover fieldset': {
                            borderWidth: '2px',
                            borderColor: 'black',
                          },
                          '&.Mui-focused fieldset': {
                            borderWidth: '2px',
                            borderColor: 'black',
                          },
                        }
                      }
                    }
                  }}
                />
              </Box>
            </Box>
          </LocalizationProvider>
        </Box>

        {/* Botón limpiar filtros en su propia fila en móviles */}
        <Box
          display="flex"
          justifyContent={{ xs: 'stretch', sm: 'center', lg: 'flex-end' }}
          width="100%"
        >
          <Button
            variant="outlined"
            onClick={() => {
              onStatusChange("all");
              onStartDateChange(null);
              onEndDateChange(null);
            }}
            sx={{
              height: '40px',
              width: { xs: '100%', sm: 'auto' },
              minWidth: { sm: '120px', lg: '140px' },
              maxWidth: { xs: '100%', sm: '200px' },
              borderColor: '#363636ff',
              backgroundColor: 'transparent',
              textTransform: 'none',
              borderRadius: 0,
              color: 'black',
              fontSize: { xs: '14px', sm: '14px' },
              '&:hover': {
                backgroundColor: '#e1e1e1ff',
              },
            }}
          >
            Limpiar filtros
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
