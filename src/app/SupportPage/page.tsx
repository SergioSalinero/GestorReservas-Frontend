"use client";

import { Suspense } from "react";
import SupportPageClient from "./SupportPageClient";
import RootLayoutClient from "@/app/components/RootLayoutClient";

export default function SupportPage() {
  return (
    <Suspense fallback={<div>Cargando soporte técnico...</div>}>
        <RootLayoutClient>
      <SupportPageClient />
      </RootLayoutClient>
    </Suspense>
  );
}