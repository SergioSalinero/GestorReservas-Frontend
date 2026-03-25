"use client";

import RootLayoutClient from "@/app/components/RootLayoutClient";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <RootLayoutClient>{children}</RootLayoutClient>;
}
