'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import { useProfile } from '@/hooks/admin';
import type { UserProfile } from '@/hooks/admin/useProfile';
import { PageStack, SectionCard, formatCurrency } from '../ui';

type FormState = {
  firstName: string;
  lastName: string;
  phone: string;
  bio: string;
  website: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
};

const toForm = (profile: UserProfile): FormState => ({
  firstName: profile.firstName ?? '',
  lastName: profile.lastName ?? '',
  phone: profile.phone ?? '',
  bio: profile.bio ?? '',
  website: profile.website ?? '',
  address: profile.address ?? '',
  city: profile.city ?? '',
  postalCode: profile.postalCode ?? '',
  country: profile.country ?? '',
});

const COMPLETION_FIELDS: (keyof FormState)[] = ['firstName', 'lastName', 'phone', 'bio', 'website', 'address', 'city', 'postalCode', 'country'];

export default function ProfileEditForm() {
  const { profile, stats, error, fetchProfile, fetchStats, updateProfile } = useProfile();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; severity: 'success' | 'error' } | null>(null);

  useEffect(() => {
    void fetchProfile();
    void fetchStats();
  }, [fetchProfile, fetchStats]);

  useEffect(() => {
    if (profile) setForm(toForm(profile));
  }, [profile]);

  const dirty = useMemo(() => {
    if (!profile || !form) return false;
    const original = toForm(profile);
    return COMPLETION_FIELDS.some(key => original[key] !== form[key]);
  }, [profile, form]);

  const completion = form
    ? Math.round((COMPLETION_FIELDS.filter(key => form[key].trim() !== '').length / COMPLETION_FIELDS.length) * 100)
    : 0;

  const setField = (name: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => (prev ? { ...prev, [name]: event.target.value } : prev));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setToast({ message: 'Le prénom et le nom sont obligatoires', severity: 'error' });
      return;
    }
    setSaving(true);
    try {
      await updateProfile(form);
      setToast({ message: 'Profil mis à jour', severity: 'success' });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : 'Échec de la mise à jour', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!profile || !form) {
    return error ? (
      <Alert severity="error">{error}</Alert>
    ) : (
      <Stack spacing={2.5}>
        <Skeleton variant="rounded" height={170} />
        <Skeleton variant="rounded" height={380} />
      </Stack>
    );
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim();

  return (
    <PageStack>
      {error && <Alert severity="error">{error}</Alert>}

      <Paper
        sx={{
          p: { xs: 2.5, md: 3.5 },
          color: 'white',
          background: 'linear-gradient(135deg, #2f5bea 0%, #6c3ce0 55%, #b5179e 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ position: 'absolute', right: -60, top: -60, width: 220, height: 220, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ position: 'relative' }}>
          <Avatar
            sx={{
              width: 92,
              height: 92,
              fontSize: 36,
              fontWeight: 800,
              border: '4px solid rgba(255,255,255,0.7)',
              bgcolor: 'rgba(255,255,255,0.2)',
            }}
          >
            {((form.firstName[0] ?? '') + (form.lastName[0] ?? '')).toUpperCase() || profile.email[0].toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 800 }} noWrap>
              {fullName || profile.email}
            </Typography>
            <Typography sx={{ opacity: 0.85 }} noWrap>
              {profile.email}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
              {profile.siren && <Chip size="small" label={`SIREN ${profile.siren}`} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)' }} />}
              {profile.siret && <Chip size="small" label={`SIRET ${profile.siret}`} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)' }} />}
            </Stack>
          </Box>
          <Box sx={{ width: { xs: '100%', sm: 220 } }}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
              <Typography variant="body2">Profil complété</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>
                {completion}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={completion}
              sx={{ height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.25)', '& .MuiLinearProgress-bar': { bgcolor: 'white' } }}
            />
          </Box>
        </Stack>
      </Paper>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <form onSubmit={handleSubmit} noValidate>
            <SectionCard title="Informations personnelles" subtitle="Ces informations apparaissent sur vos factures">
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth required label="Prénom" value={form.firstName} onChange={setField('firstName')} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth required label="Nom" value={form.lastName} onChange={setField('lastName')} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Email" value={profile.email} disabled helperText="L'email de connexion ne peut pas être modifié" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Téléphone" value={form.phone} onChange={setField('phone')} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth multiline minRows={3} label="Présentation" value={form.bio} onChange={setField('bio')} />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" sx={{ mb: 2 }}>
                Coordonnées professionnelles
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth label="Site web" value={form.website} onChange={setField('website')} placeholder="https://" />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Adresse" value={form.address} onChange={setField('address')} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth label="Code postal" value={form.postalCode} onChange={setField('postalCode')} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth label="Ville" value={form.city} onChange={setField('city')} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField fullWidth label="Pays" value={form.country} onChange={setField('country')} />
                </Grid>
              </Grid>

              <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 3 }}>
                <Button startIcon={<RestartAltRoundedIcon />} disabled={!dirty || saving} onClick={() => setForm(toForm(profile))}>
                  Réinitialiser
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!dirty || saving}
                  startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveRoundedIcon />}
                >
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </Stack>
            </SectionCard>
          </form>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={2.5}>
            <SectionCard title="Votre activité">
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Factures émises</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{stats.totalInvoices}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Encaissé</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{formatCurrency(stats.paidAmount)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">En attente</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{formatCurrency(stats.pendingAmount)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Score IA</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{stats.aiScore ? `${stats.aiScore}/100` : '—'}</Typography>
                </Stack>
              </Stack>
            </SectionCard>

            <SectionCard title="Informations légales">
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <BusinessRoundedIcon color="primary" />
                  <Typography color="text.secondary">Définies à l&apos;inscription</Typography>
                </Stack>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    SIREN
                  </Typography>
                  <Typography>{profile.siren || '—'}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    SIRET
                  </Typography>
                  <Typography>{profile.siret || '—'}</Typography>
                </Box>
              </Stack>
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>

      <Snackbar open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </PageStack>
  );
}
