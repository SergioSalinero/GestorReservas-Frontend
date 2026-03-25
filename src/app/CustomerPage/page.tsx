import React, { Suspense } from "react";
import CustomerPageClient from "./CustomerPageClient";
import RootLayoutClient from "@/app/components/RootLayoutClient";

export default function CustomerPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <RootLayoutClient>
        <CustomerPageClient />
      </RootLayoutClient>
    </Suspense>
  );
}
