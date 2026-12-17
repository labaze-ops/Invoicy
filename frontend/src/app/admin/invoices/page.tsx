"use client";

import { Suspense } from "react";
import PageHeader from "@/components/Admin/PageHeader";
import InvoiceManagement from "@/components/Admin/sections/InvoiceManagement";

export default function InvoicesPage() {
  return (
    <>
      <PageHeader title="Factures" subtitle="Créez, modifiez et suivez toutes vos factures" />
      <Suspense fallback={null}>
        <InvoiceManagement />
      </Suspense>
    </>
  );
}
