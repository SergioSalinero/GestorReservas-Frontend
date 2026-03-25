// app/DashboardPage/layout.tsx (SERVER component)
import React, { Suspense } from "react";
import RootLayoutClient from "@/app/components/RootLayoutClient";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>Cargando layout...</div>}>
      <RootLayoutClient>{children}</RootLayoutClient>
    </Suspense>
  );
}