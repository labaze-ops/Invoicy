'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import MarkEmailReadRoundedIcon from '@mui/icons-material/MarkEmailReadRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import AddAlertRoundedIcon from '@mui/icons-material/AddAlertRounded';
import { useInvoices, useReminders } from '@/hooks/admin';
import type { Reminder } from '@/hooks/admin/useReminders';
import { EmptyState, PageStack, SectionCard, StatCard, formatCurrency, formatDate } from '../ui';

type Filter = 'all' | Reminder['status'];

const statusMeta: Record<Reminder['status'], { label: string; color: 'warning' | 'success' | 'error' }> = {
  pending: { label: 'Programmé', color: 'warning' },
  sent: { label: 'Envoyé', color: 'success' },
  failed: { label: 'Échec', color: 'error' },
};

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'pending', label: 'Programmés' },
  { key: 'sent', label: 'Envoyés' },
  { key: 'failed', label: 'Échecs' },
];

export default function ReminderManagement() {
  const { reminders, loading, error, fetchReminders, createAutomaticReminders, sendReminder, deleteReminder } = useReminders();
  const { invoices, fetchInvoices } = useInvoices();

  const [filter, setFilter] = useState<Filter>('all');
  const [invoiceToRemind, setInvoiceToRemind] = useState('');
  const [scheduling, setScheduling] = useState(false);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<Reminder | null>(null);
  const [toast, setToast] = useState<{ message: string; severity: 'success' | 'error' } | null>(null);

  useEffect(() => {
    void fetchReminders();
    void fetchInvoices();
  }, [fetchReminders, fetchInvoices]);

  const remindable = invoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled' && !!i.dueDate);

  const counts = useMemo(
    () => ({
      all: reminders.length,
      pending: reminders.filter(r => r.status === 'pending').length,
      sent: reminders.filter(r => r.status === 'sent').length,
      failed: reminders.filter(r => r.status === 'failed').length,
    }),
    [reminders]
  );

  const visible = reminders.filter(r => filter === 'all' || r.status === filter);
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleSchedule = async () => {
    setScheduling(true);
    try {
      await createAutomaticReminders(Number(invoiceToRemind));
      setInvoiceToRemind('');
      setToast({ message: 'Rappels programmés à J-7, J-1 et le jour de l’échéance', severity: 'success' });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : 'Impossible de programmer les rappels', severity: 'error' });
    } finally {
      setScheduling(false);
    }
  };

  const handleSend = async (reminder: Reminder) => {
    setSendingId(reminder.id);
    try {
      await sendReminder(reminder.id);
      setToast({ message: `Rappel envoyé pour ${reminder.invoiceNumber}`, severity: 'success' });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "L'envoi a échoué", severity: 'error' });
    } finally {
      setSendingId(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteReminder(toDelete.id);
      setToast({ message: 'Rappel supprimé', severity: 'success' });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : 'Suppression impossible', severity: 'error' });
    } finally {
      setToDelete(null);
    }
  };

  return (
    <PageStack>
      {error && <Alert severity="error">{error}</Alert>}

      <SectionCard title="Programmer des rappels" subtitle="Trois relances automatiques : 7 jours avant, la veille et le jour de l'échéance">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
          <TextField
            select
            size="small"
            label="Facture à relancer"
            value={invoiceToRemind}
            onChange={e => setInvoiceToRemind(e.target.value)}
            sx={{ minWidth: { md: 380 } }}
            disabled={remindable.length === 0}
            helperText={
              remindable.length === 0
                ? "Aucune facture impayée avec date d'échéance"
                : remindable.some(i => !i.clientEmail)
                ? 'Certaines factures sont grisées : ajoutez l’email du client dans la page Clients'
                : undefined
            }
          >
            {remindable.map(invoice => (
              <MenuItem key={invoice.id} value={String(invoice.id)} disabled={!invoice.clientEmail}>
                {invoice.number} — {invoice.clientName || 'Sans client'} (échéance {formatDate(invoice.dueDate)})
                {!invoice.clientEmail && ' · email du client manquant'}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            startIcon={scheduling ? <CircularProgress size={16} color="inherit" /> : <AddAlertRoundedIcon />}
            disabled={!invoiceToRemind || scheduling}
            onClick={handleSchedule}
          >
            Programmer
          </Button>
        </Stack>
      </SectionCard>

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Rappels" value={counts.all} icon={<NotificationsActiveRoundedIcon />} color="#2f5bea" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Programmés" value={counts.pending} icon={<ScheduleRoundedIcon />} color="#f5a524" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Envoyés" value={counts.sent} icon={<MarkEmailReadRoundedIcon />} color="#1fa971" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Échecs" value={counts.failed} icon={<ErrorOutlineRoundedIcon />} color="#e5484d" hint={counts.failed ? "Vérifiez l'email du client" : undefined} />
        </Grid>
      </Grid>

      <Paper sx={{ overflow: 'hidden' }}>
        <Stack direction="row" spacing={1} sx={{ p: 2.5, overflowX: 'auto' }}>
          {FILTERS.map(({ key, label }) => (
            <Chip
              key={key}
              label={`${label} (${counts[key]})`}
              clickable
              color={filter === key ? 'primary' : 'default'}
              variant={filter === key ? 'filled' : 'outlined'}
              onClick={() => setFilter(key)}
            />
          ))}
        </Stack>

        {loading && reminders.length === 0 ? (
          <Stack spacing={1} sx={{ p: 2.5, pt: 0 }}>
            {[0, 1, 2, 3].map(i => (
              <Skeleton key={i} variant="rounded" height={48} />
            ))}
          </Stack>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<NotificationsActiveRoundedIcon />}
            title={reminders.length === 0 ? 'Aucun rappel programmé' : 'Aucun rappel pour ce filtre'}
            description={reminders.length === 0 ? 'Choisissez une facture impayée ci-dessus pour programmer ses relances.' : undefined}
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Facture</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell align="right">Montant</TableCell>
                  <TableCell>Date prévue</TableCell>
                  <TableCell>Message</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map(reminder => {
                  const meta = statusMeta[reminder.status];
                  const due = reminder.status === 'pending' && reminder.dueDate.slice(0, 10) <= todayIso;
                  return (
                    <TableRow key={reminder.id} hover>
                      <TableCell sx={{ fontWeight: 700 }}>{reminder.invoiceNumber}</TableCell>
                      <TableCell>{reminder.clientName || '—'}</TableCell>
                      <TableCell align="right">{formatCurrency(reminder.amount)}</TableCell>
                      <TableCell>
                        {formatDate(reminder.dueDate)}
                        {due && (
                          <Typography variant="caption" color="warning.main" sx={{ display: 'block', fontWeight: 600 }}>
                            À envoyer
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography variant="body2" color="text.secondary" noWrap title={reminder.message}>
                          {reminder.message || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={meta.label} color={meta.color} size="small" />
                      </TableCell>
                      <TableCell align="right">
                        {reminder.status !== 'sent' && (
                          <Tooltip title="Envoyer maintenant">
                            <span>
                              <IconButton size="small" color="primary" onClick={() => handleSend(reminder)} disabled={sendingId === reminder.id} aria-label="Envoyer le rappel">
                                {sendingId === reminder.id ? <CircularProgress size={18} /> : <SendRoundedIcon fontSize="small" />}
                              </IconButton>
                            </span>
                          </Tooltip>
                        )}
                        <Tooltip title="Supprimer">
                          <IconButton size="small" color="error" onClick={() => setToDelete(reminder)} aria-label="Supprimer le rappel">
                            <DeleteRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Dialog open={Boolean(toDelete)} onClose={() => setToDelete(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Supprimer ce rappel ?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Le rappel prévu le {formatDate(toDelete?.dueDate)} pour la facture <strong>{toDelete?.invoiceNumber}</strong> sera supprimé.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setToDelete(null)}>Annuler</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={4500} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </PageStack>
  );
}
