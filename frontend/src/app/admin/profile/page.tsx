"use client";

import PageHeader from "@/components/Admin/PageHeader";
import ProfileEditForm from "@/components/Admin/sections/ProfileEditForm";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Mon profil" subtitle="Vos informations personnelles et professionnelles" />
      <ProfileEditForm />
    </>
  );
}
