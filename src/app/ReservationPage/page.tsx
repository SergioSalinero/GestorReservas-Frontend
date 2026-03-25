import React, { Suspense } from "react";
import ReservationPageClient from "./ReservationPageClient";
import RootLayoutClient from "@/app/components/RootLayoutClient";

export default function ReservationPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <RootLayoutClient>
        <ReservationPageClient />
      </RootLayoutClient>
    </Suspense>
  );
}
