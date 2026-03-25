"use client";

import React, { useEffect, useState } from "react";
import { Grid } from "@mui/material";
import { useSearchParams } from "next/navigation";
//import StatsCard from "@/app/components/StatsCard";
//import ReservationHourRangeList from "@/app/components/ReservationHourRangeList";
import CalendarToday from '@mui/icons-material/CalendarTodayTwoTone';
import Group from '@mui/icons-material/PeopleAltTwoTone';
//import { GET_DASHBOARD_DATA } from '@/app/utils/config';


const DashboardPageClient: React.FC = () => {
  /*const [reservations, setReservations] = useState([]);
  const [numReservationsToday, setNumReservationsToday] = useState(0);
  const [totalPeople, setTotalPeople] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = GET_DASHBOARD_DATA + '?id=' + id;

        const response = await fetch(url);

        const data = await response.json();
        const dashboarData = data[0].output.data;

        setNumReservationsToday(dashboarData.numReservationsToday);
        setTotalPeople(dashboarData.totalPeople);
        setReservations(dashboarData.reservations);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);*/

  return (
    <Grid
      sx={{
        padding: {
          xs: '0px 0px 20px 0px',  // móviles
          sm: '0px 20px 20px 20px' // tablets y más grandes
        }
      }}
    >

      <Grid container spacing={3} sx={{ marginBottom: '40px' }}>
        <Grid size={{ xs: 6 }}>
          {/*<StatsCard
            title="Reservas Hoy"
            value={isLoading ? undefined : numReservationsToday}
            icon={<CalendarToday />}
          />*/}
        </Grid>
        <Grid size={{ xs: 6 }}>
          {/*<StatsCard
            title="Total Personas"
            value={isLoading ? undefined : totalPeople}
            icon={<Group />}
          />*/}
        </Grid>
        {/*<Grid size={{ xs: 12, sm: 4 }}>
          <StatsCard
            title="Completadas"
            value={isLoading ? undefined : getCompletedReservations(reservations)}
            icon={<CheckCircle />}
          />
        </Grid>*/}
      </Grid>


      <Grid container>
        <Grid size={{ xs: 12 }}>
          {/*<ReservationHourRangeList
            selectedDay={new Date()}
            reservations={reservations}
          />*/}
        </Grid>
      </Grid>

    </Grid>
  );
};

export default DashboardPageClient;
