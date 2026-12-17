"use client";

import PageHeader from "@/components/Admin/PageHeader";
import AIIntegration from "@/components/Admin/sections/AIIntegration";

export default function AnalyseIaPage() {
  return (
    <>
      <PageHeader title="Analyse IA" subtitle="Risque de paiement, prédictions et recommandations" />
      <AIIntegration />
    </>
  );
}
