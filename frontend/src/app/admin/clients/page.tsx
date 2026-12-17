"use client";

import { Suspense } from "react";
import PageHeader from "@/components/Admin/PageHeader";
import ClientManagement from "@/components/Admin/sections/ClientManagement";

export default function ClientsPage() {
  return (
    <>
      <PageHeader title="Clients" subtitle="Vos clients et leurs coordonnées, utilisées pour les relances automatiques" />
      <Suspense fallback={null}>
        <ClientManagement />
      </Suspense>
    </>
  );
}
