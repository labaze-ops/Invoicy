'use client';

import { useState, useCallback } from 'react';
import { apiRequest, errorMessage } from './api';

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  bio?: string;
  website?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  avatar?: string;
  siren?: string;
  siret?: string;
  companyName?: string;
}

export interface ProfileStats {
  totalInvoices: number;
  totalRevenue: number;
  pendingAmount: number;
  paidAmount: number;
  aiScore?: number;
}

interface ApiProfile {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  phone: string | null;
  bio: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  logo: string | null;
  siren: string | null;
  siret: string | null;
}

const fromApi = (p: ApiProfile): UserProfile => ({
  id: p.id,
  email: p.email,
  firstName: p.firstname ?? '',
  lastName: p.lastname ?? '',
  phone: p.phone ?? '',
  bio: p.bio ?? '',
  website: p.website ?? '',
  address: p.address ?? '',
  city: p.city ?? '',
  postalCode: p.postal_code ?? '',
  country: p.country ?? '',
  avatar: p.logo ?? undefined,
  siren: p.siren ?? undefined,
  siret: p.siret ?? undefined,
});

const toApi = (u: Partial<UserProfile>) => {
  const body: Record<string, unknown> = {};
  if (u.firstName !== undefined) body.firstname = u.firstName;
  if (u.lastName !== undefined) body.lastname = u.lastName;
  if (u.phone !== undefined) body.phone = u.phone;
  if (u.bio !== undefined) body.bio = u.bio;
  if (u.website !== undefined) body.website = u.website;
  if (u.address !== undefined) body.address = u.address;
  if (u.city !== undefined) body.city = u.city;
  if (u.postalCode !== undefined) body.postal_code = u.postalCode;
  if (u.country !== undefined) body.country = u.country;
  return body;
};

const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<ProfileStats>({
    totalInvoices: 0,
    totalRevenue: 0,
    pendingAmount: 0,
    paidAmount: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProfile(fromApi(await apiRequest<ApiProfile>('/user/profile')));
    } catch (err) {
      setError(errorMessage(err, 'Erreur lors du chargement du profil'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      setStats(await apiRequest<ProfileStats>('/user/stats'));
    } catch (err) {
      setError(errorMessage(err, 'Erreur lors du chargement des statistiques'));
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    setLoading(true);
    setError(null);
    try {
      const updated = fromApi(
        await apiRequest<ApiProfile>('/user/profile', {
          method: 'PUT',
          body: JSON.stringify(toApi(updates)),
        })
      );
      setProfile(updated);
      return updated;
    } catch (err) {
      setError(errorMessage(err, 'Erreur lors de la mise à jour du profil'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    profile,
    stats,
    loading,
    error,
    fetchProfile,
    fetchStats,
    updateProfile,
  };
};

export default useProfile;
