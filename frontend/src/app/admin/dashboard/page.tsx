"use client";

import Link from "next/link";
import { Button } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import PageHeader from "@/components/Admin/PageHeader";
import Dashboard from "@/components/Admin/sections/Dashboard";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle="Vue d'ensemble de votre activité de facturation"
        actions={
          <Button component={Link} href="/admin/invoices?new=1" variant="contained" startIcon={<AddRoundedIcon />}>
            Nouvelle facture
          </Button>
        }
      />
      <Dashboard />
    </>
  );
}
