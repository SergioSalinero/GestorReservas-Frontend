import React, { Suspense } from "react";
import LoginPageClient from "./LoginPageClient";

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Cargando todo...</div>}>
        <LoginPageClient />
    </Suspense>
  );
}
