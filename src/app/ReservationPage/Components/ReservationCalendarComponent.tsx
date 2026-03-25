import React from 'react';
import { Card, CardContent, Button, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { SpecialSchedules, Schedules } from '@/app/components/helpers';

interface Props {
  selectedDay: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDayClick: (day: Date) => void;
  reservedDates?: Date[];
  specialSchedules?: SpecialSchedules[];
  schedules?: Schedules[];
}

export function Calendar({ selectedDay, onPrevMonth, onNextMonth, onDayClick, reservedDates, specialSchedules, schedules }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  const daysOfWeek = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  const getDaysInMonth = (month: number, year: number): number[] => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (new Date(year, month, 1).getDay() + 6) % 7;
    const days: number[] = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(0);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const daysInMonth = getDaysInMonth(selectedDay.getMonth(), selectedDay.getFullYear());

  const isReserved = (day: number) => {
    if (!reservedDates) return false;
    const date = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), day);
    return reservedDates.some(reservedDate =>
      reservedDate.toDateString() === date.toDateString()
    );
  };

  const isClosed = (day: number): boolean => {
    const date = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), day);
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

    const holiday = specialSchedules?.find(h => new Date(h.date).toDateString() === date.toDateString());
    if (holiday?.is_closed) return true;

    const schedule = schedules?.find(s => s.day.toLowerCase() === dayOfWeek);
    return schedule?.is_closed ?? false;
  };

  return (
    <Card
      sx={{
        width: '100%',
        height: '100%',
        margin: 'auto',
        overflowX: 'hidden',
        borderRadius: 0,
        backgroundColor: 'white',
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
        "&:hover": {
          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
        }
      }}
    >
      <CardContent>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold', fontSize: isMobile ? '1.2rem' : '1.3rem' }}>
            {months[selectedDay.getMonth()]} {selectedDay.getFullYear()}
          </Typography>
          <div>
            <Button onClick={onPrevMonth} sx={{ fontSize: '1.5rem', padding: '4px', color: '#1F2937' }}>
              <ChevronLeft />
            </Button>
            <Button onClick={onNextMonth} sx={{ fontSize: '1.5rem', padding: '4px', color: '#1F2937' }}>
              <ChevronRight />
            </Button>
          </div>
        </div>

        {/* Days of Week */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          marginTop: 10,
          fontWeight: 'bold',
        }}>
          {daysOfWeek.map((day) => (
            <Typography key={day} align="center" sx={{ fontSize: isMobile ? '0.8rem' : '1.2rem' }}>
              {day}
            </Typography>
          ))}
        </div>

        {/* Days Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: isMobile ? '4px' : '8px',
          marginTop: 10
        }}>
          {daysInMonth.map((day, index) => {
            if (day === 0) return <div key={index} />;

            const date = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), day);
            const isToday = date.toDateString() === new Date().toDateString();

            return (
              <Button
                key={`${selectedDay.getFullYear()}-${selectedDay.getMonth()}-${index}`}
                variant="outlined"
                color="primary"
                fullWidth
                onClick={() => onDayClick(date)}
                sx={{
                  fontSize: isMobile ? '0.85rem' : '1rem',
                  padding: isMobile ? '8px' : '16px',
                  height: isMobile ? '40px' : '60px',
                  fontWeight: day === selectedDay.getDate() ? 'bold' : 'normal',
                  backgroundColor: isClosed(day)
                    ? '#f44336'
                    : day === selectedDay.getDate()
                      ? '#1F2937'
                      : 'transparent',
                  color: isClosed(day)
                    ? '#fff'
                    : day === selectedDay.getDate()
                      ? '#fff'
                      : 'inherit',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  border: isToday ? '2px solid #1F2937' : '1px solid #ccc',
                  borderRadius: 0,
                  minWidth: 0
                }}
              >
                {day}
                {isReserved(day) && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 4,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 6,
                      height: 6,
                      backgroundColor: '#7e7e7eff',
                      borderRadius: '50%',
                    }}
                  />
                )}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default Calendar;
