'use client';

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
} from '@mui/material';
import type { Client, ClientFormData } from '@/hooks/admin/useClients';

interface ClientFormDialogProps {
  open: boolean;
  client?: Client | null;
  onClose: () => void;
  onSubmit: (data: ClientFormData) => Promise<unknown>;
}

const EMPTY: ClientFormData = { companyName: '', firstName: '', lastName: '', email: '', phone: '', country: '', town: '' };

const toForm = (client?: Client | null): ClientFormData =>
  client
    ? {
        companyName: client.companyName,
        firstName: client.firstName,
        lastName: client.lastName,
        email: client.email,
        phone: client.phone,
        country: client.country,
        town: client.town,
      }
    : EMPTY;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ClientFormDialog({ open, client, onClose, onSubmit }: ClientFormDialogProps) {
  const [form, setForm] = useState<ClientFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ClientFormData, string>>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toForm(client));
      setErrors({});
      setApiError(null);
    }
  }, [open, client]);

  const setField = (name: keyof ClientFormData) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [name]: event.target.value }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof ClientFormData, string>> = {};
    if (!form.companyName.trim() && !form.firstName.trim() && !form.lastName.trim()) {
      next.companyName = 'Indiquez une société ou un nom de contact';
    }
    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      next.email = "Cette adresse email n'est pas valide";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!validate()) return;
    setSaving(true);
    setApiError(null);
    try {
      await onSubmit({ ...form, email: form.email.trim() });
      onClose();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Échec de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ fontWeight: 800 }}>{client ? 'Modifier le client' : 'Nouveau client'}</DialogTitle>
        <DialogContent>
          {apiError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {apiError}
            </Alert>
          )}
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                autoFocus
                label="Société"
                value={form.companyName}
                onChange={setField('companyName')}
                error={Boolean(errors.companyName)}
                helperText={errors.companyName}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Prénom du contact" value={form.firstName} onChange={setField('firstName')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Nom du contact" value={form.lastName} onChange={setField('lastName')} />
            </Grid>
            <Grid item xs={12} sm={7}>
              <TextField
                fullWidth
                type="email"
                label="Email"
                value={form.email}
                onChange={setField('email')}
                error={Boolean(errors.email)}
                helperText={errors.email ?? 'Nécessaire pour envoyer les relances automatiques'}
              />
            </Grid>
            <Grid item xs={12} sm={5}>
              <TextField fullWidth label="Téléphone" value={form.phone} onChange={setField('phone')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Ville" value={form.town} onChange={setField('town')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Pays (code)"
                value={form.country}
                onChange={setField('country')}
                placeholder="FR"
                helperText="Détermine la langue des relances"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={saving}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Enregistrement…' : client ? 'Enregistrer' : 'Créer le client'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
