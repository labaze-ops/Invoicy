"use client";

import PageHeader from "@/components/Admin/PageHeader";
import ReminderManagement from "@/components/Admin/sections/ReminderManagement";

export default function RappelsPage() {
  return (
    <>
      <PageHeader title="Rappels" subtitle="Relances automatiques avant et après échéance" />
      <ReminderManagement />
    </>
  );
}
