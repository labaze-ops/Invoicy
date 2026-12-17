'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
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
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { useAIAnalytics, useClients, useInvoices, useReminders } from '@/hooks/admin';
import { clientLabel, type Client, type ClientFormData } from '@/hooks/admin/useClients';
import ClientFormDialog from '../ClientFormDialog';
import { isInvoiceOverdue, type Invoice } from '@/hooks/admin/useInvoices';
import {
  PageStack,
  EmptyState,
  InvoiceStatusChip,
  StatCard,
  displayStatus,
  dueLabel,
  formatCurrency,
  formatDate,
  invoiceStatusMeta,
  type DisplayStatus,
} from '../ui';

type Filter = 'all' | DisplayStatus;

interface FormState {
  number: string;
  clientId: number | null;
  description: string;
  amount: string;
  status: Invoice['status'];
  dueDate: string;
}

const EMPTY_FORM: FormState = { number: '', clientId: null, description: '', amount: '', status: 'draft', dueDate: '' };

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'draft', label: 'Brouillons' },
  { key: 'sent', label: 'Envoyées' },
  { key: 'overdue', label: 'En retard' },
  { key: 'paid', label: 'Payées' },
  { key: 'cancelled', label: 'Annulées' },
];

type ClientOption = Client | { createNew: true };
const CREATE_OPTION: ClientOption = { createNew: true };
const isCreateOption = (option: ClientOption): option is { createNew: true } => 'createNew' in option;

const FORM_STATUSES: Invoice['status'][] = ['draft', 'sent', 'paid', 'cancelled'];

export default function InvoiceManagement() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { invoices, loading, error, fetchInvoices, createInvoice, updateInvoice, deleteInvoice } = useInvoices();
  const { clients, fetchClients, createClient, updateClient } = useClients();
  const { analyzeInvoice } = useAIAnalytics();
  const { createAutomaticReminders } = useReminders();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);

  const [clientDialog, setClientDialog] = useState<{ open: boolean; client: Client | null }>({ open: false, client: null });
  const [detail, setDetail] = useState<Invoice | null>(null);
  const [toDelete, setToDelete] = useState<Invoice | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; severity: 'success' | 'error' } | null>(null);

  useEffect(() => {
    void fetchInvoices();
    void fetchClients();
  }, [fetchInvoices, fetchClients]);

  const openCreate = (clientId: number | null = null) => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, clientId });
    setFormErrors({});
    setFormOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate(Number(searchParams.get('client')) || null);
      router.replace('/admin/invoices');
    }
  }, [searchParams, router]);

  const openEdit = (invoice: Invoice) => {
    setEditingId(invoice.id);
    setForm({
      number: invoice.number,
      clientId: invoice.clientId,
      description: invoice.description ?? '',
      amount: String(invoice.amount),
      status: invoice.status === 'overdue' ? 'sent' : invoice.status,
      dueDate: invoice.dueDate ?? '',
    });
    setFormErrors({});
    setDetail(null);
    setFormOpen(true);
  };

  const selectedClient = useMemo(() => clients.find(c => c.id === form.clientId) ?? null, [clients, form.clientId]);

  const handleClientSubmit = async (data: ClientFormData) => {
    if (clientDialog.client) {
      await updateClient(clientDialog.client.id, data);
    } else {
      const created = await createClient(data);
      setForm(prev => ({ ...prev, clientId: created.id }));
      setFormErrors(prev => ({ ...prev, clientId: undefined }));
    }
  };

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: invoices.length, draft: 0, sent: 0, overdue: 0, paid: 0, cancelled: 0 };
    invoices.forEach(invoice => {
      result[displayStatus(invoice)] += 1;
    });
    return result;
  }, [invoices]);

  const totals = useMemo(() => {
    const sum = (predicate: (i: Invoice) => boolean) =>
      invoices.filter(predicate).reduce((total, i) => total + i.amount, 0);
    return {
      paid: sum(i => i.status === 'paid'),
      open: sum(i => i.status === 'sent' && !isInvoiceOverdue(i)),
      overdue: sum(i => isInvoiceOverdue(i)),
    };
  }, [invoices]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return invoices.filter(invoice => {
      if (filter !== 'all' && displayStatus(invoice) !== filter) return false;
      if (!term) return true;
      return [invoice.number, invoice.clientName, invoice.description].some(value =>
        (value ?? '').toLowerCase().includes(term)
      );
    });
  }, [invoices, search, filter]);

  useEffect(() => {
    setPage(0);
  }, [search, filter]);

  const pageRows = visible.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const validate = () => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (!form.clientId) errors.clientId = 'Sélectionnez ou créez un client';
    const amount = parseFloat(form.amount.replace(',', '.'));
    if (!form.amount || Number.isNaN(amount) || amount <= 0) errors.amount = 'Saisissez un montant supérieur à 0';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = { ...form, amount: form.amount.replace(',', '.') };
    try {
      if (editingId) {
        await updateInvoice(editingId, payload);
        setToast({ message: 'Facture mise à jour', severity: 'success' });
      } else {
        await createInvoice(payload);
        setToast({ message: 'Facture créée', severity: 'success' });
      }
      setFormOpen(false);
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Échec de l'enregistrement", severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const runAction = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      setToast({ message: success, severity: 'success' });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "L'action a échoué", severity: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (invoice: Invoice, status: Invoice['status'], message: string) => {
    await runAction(async () => {
      const updated = await updateInvoice(invoice.id, { status });
      setDetail(updated);
    }, message);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    await runAction(() => deleteInvoice(toDelete.id), 'Facture supprimée');
    setToDelete(null);
    setDetail(null);
  };

  const setField = (name: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [name]: event.target.value }));
    setFormErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const initialLoading = loading && invoices.length === 0;

  return (
    <PageStack>
      {error && <Alert severity="error">{error}</Alert>}

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Factures" value={invoices.length} icon={<ReceiptLongRoundedIcon />} color="#b5179e" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Encaissé" value={formatCurrency(totals.paid)} icon={<PaymentsRoundedIcon />} color="#1fa971" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="À encaisser" value={formatCurrency(totals.open)} icon={<HourglassTopRoundedIcon />} color="#2f5bea" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="En retard" value={formatCurrency(totals.overdue)} icon={<WarningAmberRoundedIcon />} color="#e5484d" />
        </Grid>
      </Grid>

      <Paper sx={{ overflow: 'hidden' }}>
        <Stack spacing={2} sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between">
            <TextField
              size="small"
              placeholder="Rechercher un numéro, un client…"
              value={search}
              onChange={event => setSearch(event.target.value)}
              sx={{ minWidth: { md: 340 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openCreate()}>
              Nouvelle facture
            </Button>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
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
        </Stack>

        {initialLoading ? (
          <Stack spacing={1} sx={{ p: 2.5, pt: 0 }}>
            {[0, 1, 2, 3, 4].map(i => (
              <Skeleton key={i} variant="rounded" height={48} />
            ))}
          </Stack>
        ) : invoices.length === 0 ? (
          <EmptyState
            icon={<ReceiptLongRoundedIcon />}
            title="Aucune facture pour l'instant"
            description="Créez votre première facture : elle apparaîtra ici avec son statut, son échéance et ses actions."
            action={
              <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openCreate()}>
                Créer une facture
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState icon={<SearchRoundedIcon />} title="Aucun résultat" description="Modifiez votre recherche ou le filtre de statut." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Facture</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell align="right">Montant TTC</TableCell>
                    <TableCell>Échéance</TableCell>
                    <TableCell>Statut</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map(invoice => (
                    <TableRow key={invoice.id} hover sx={{ cursor: 'pointer' }} onClick={() => setDetail(invoice)}>
                      <TableCell sx={{ fontWeight: 700 }}>{invoice.number}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Avatar sx={{ width: 30, height: 30, fontSize: 13, bgcolor: 'rgba(47,91,234,0.12)', color: 'primary.main' }}>
                            {(invoice.clientName || '?')[0].toUpperCase()}
                          </Avatar>
                          <span>{invoice.clientName || '—'}</span>
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {formatCurrency(invoice.amount)}
                      </TableCell>
                      <TableCell>
                        {formatDate(invoice.dueDate)}
                        {dueLabel(invoice) && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {dueLabel(invoice)}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <InvoiceStatusChip invoice={invoice} />
                      </TableCell>
                      <TableCell align="right" onClick={event => event.stopPropagation()}>
                        <Tooltip title="Voir">
                          <IconButton size="small" onClick={() => setDetail(invoice)} aria-label="Voir la facture">
                            <VisibilityRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Modifier">
                          <IconButton size="small" onClick={() => openEdit(invoice)} aria-label="Modifier la facture">
                            <EditRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton size="small" color="error" onClick={() => setToDelete(invoice)} aria-label="Supprimer la facture">
                            <DeleteRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={visible.length}
              page={page}
              onPageChange={(_, next) => setPage(next)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={event => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="Lignes par page"
              labelDisplayedRows={({ from, to, count }) => `${from}–${to} sur ${count}`}
            />
          </>
        )}
      </Paper>

      {/* Création / édition */}
      <Dialog open={formOpen} onClose={() => !saving && setFormOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit} noValidate>
          <DialogTitle sx={{ fontWeight: 800 }}>{editingId ? 'Modifier la facture' : 'Nouvelle facture'}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Numéro"
                  value={form.number}
                  onChange={setField('number')}
                  placeholder="Généré automatiquement"
                  helperText={editingId ? undefined : 'Laissez vide pour un numéro automatique'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Autocomplete<ClientOption, false, false, false>
                  options={[...clients, CREATE_OPTION]}
                  value={selectedClient}
                  getOptionLabel={option => (isCreateOption(option) ? '' : clientLabel(option))}
                  isOptionEqualToValue={(option, value) => !isCreateOption(option) && !isCreateOption(value) && option.id === value.id}
                  filterOptions={(options, state) => {
                    const term = state.inputValue.trim().toLowerCase();
                    const matches = options.filter(
                      option => isCreateOption(option) || clientLabel(option).toLowerCase().includes(term) || option.email.toLowerCase().includes(term)
                    );
                    return matches;
                  }}
                  onChange={(_, option) => {
                    if (option && isCreateOption(option)) {
                      setClientDialog({ open: true, client: null });
                      return;
                    }
                    setForm(prev => ({ ...prev, clientId: option ? option.id : null }));
                    setFormErrors(prev => ({ ...prev, clientId: undefined }));
                  }}
                  noOptionsText="Aucun client"
                  renderOption={(props, option) =>
                    isCreateOption(option) ? (
                      <li {...props} key="create-client" style={{ color: '#2f5bea', fontWeight: 700 }}>
                        + Nouveau client
                      </li>
                    ) : (
                      <li {...props} key={option.id}>
                        <Stack>
                          <span>{clientLabel(option)}</span>
                          <Typography variant="caption" color={option.email ? 'text.secondary' : 'warning.main'}>
                            {option.email || 'Email manquant'}
                          </Typography>
                        </Stack>
                      </li>
                    )
                  }
                  renderInput={params => (
                    <TextField {...params} required label="Client" error={Boolean(formErrors.clientId)} helperText={formErrors.clientId} />
                  )}
                />
              </Grid>
              {selectedClient && !selectedClient.email && (
                <Grid item xs={12}>
                  <Alert
                    severity="warning"
                    action={
                      <Button color="inherit" size="small" onClick={() => setClientDialog({ open: true, client: selectedClient })}>
                        Ajouter l&apos;email
                      </Button>
                    }
                  >
                    Ce client n&apos;a pas d&apos;email : les relances automatiques ne pourront pas lui être envoyées.
                  </Alert>
                </Grid>
              )}
              <Grid item xs={12}>
                <TextField fullWidth multiline minRows={2} label="Description" value={form.description} onChange={setField('description')} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Montant TTC"
                  value={form.amount}
                  onChange={setField('amount')}
                  error={Boolean(formErrors.amount)}
                  helperText={formErrors.amount}
                  inputProps={{ inputMode: 'decimal' }}
                  InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Date d'échéance"
                  value={form.dueDate}
                  onChange={setField('dueDate')}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField select fullWidth label="Statut" value={form.status} onChange={setField('status')}>
                  {FORM_STATUSES.map(status => (
                    <MenuItem key={status} value={status}>
                      {invoiceStatusMeta[status].label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setFormOpen(false)} disabled={saving}>
              Annuler
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Enregistrement…' : editingId ? 'Enregistrer' : 'Créer la facture'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <ClientFormDialog
        open={clientDialog.open}
        client={clientDialog.client}
        onClose={() => setClientDialog({ open: false, client: null })}
        onSubmit={handleClientSubmit}
      />

      {/* Détail */}
      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} maxWidth="sm" fullWidth>
        {detail && (
          <>
            <DialogTitle>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" component="span">
                  {detail.number}
                </Typography>
                <InvoiceStatusChip invoice={detail} />
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Client
                  </Typography>
                  <Typography sx={{ fontWeight: 600 }}>{detail.clientName || '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Montant TTC
                  </Typography>
                  <Typography sx={{ fontWeight: 800 }}>{formatCurrency(detail.amount)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Créée le
                  </Typography>
                  <Typography>{formatDate(detail.createdAt)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Échéance
                  </Typography>
                  <Typography>
                    {formatDate(detail.dueDate)} {dueLabel(detail) && `· ${dueLabel(detail)}`}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    Description
                  </Typography>
                  <Typography>{detail.description || '—'}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                Actions rapides
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {detail.status === 'draft' && (
                  <Button size="small" variant="outlined" startIcon={<SendRoundedIcon />} disabled={busy} onClick={() => changeStatus(detail, 'sent', 'Facture marquée comme envoyée')}>
                    Marquer envoyée
                  </Button>
                )}
                {detail.status !== 'paid' && detail.status !== 'cancelled' && (
                  <Button size="small" variant="outlined" color="success" startIcon={<CheckCircleRoundedIcon />} disabled={busy} onClick={() => changeStatus(detail, 'paid', 'Facture marquée comme payée')}>
                    Marquer payée
                  </Button>
                )}
                {detail.status !== 'paid' && detail.status !== 'cancelled' && (
                  <Button size="small" variant="outlined" startIcon={<AutoAwesomeRoundedIcon />} disabled={busy} onClick={() => runAction(() => analyzeInvoice(detail.id), 'Analyse IA terminée — consultez l’onglet Analyse IA')}>
                    Analyser avec l&apos;IA
                  </Button>
                )}
                {detail.dueDate && detail.status !== 'paid' && detail.status !== 'cancelled' && (
                  <Button size="small" variant="outlined" startIcon={<NotificationsActiveRoundedIcon />} disabled={busy || !detail.clientEmail} onClick={() => runAction(() => createAutomaticReminders(detail.id), 'Rappels programmés')}>
                    Programmer les rappels
                  </Button>
                )}
              </Stack>
              {detail.dueDate && detail.status !== 'paid' && detail.status !== 'cancelled' && !detail.clientEmail && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  Le client n&apos;a pas d&apos;email : ajoutez-le dans <Link href="/admin/clients">Clients</Link> pour programmer des rappels.
                </Alert>
              )}
              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button component={Link} href="/admin/analyse-ia" size="small">
                  Voir les analyses
                </Button>
                <Button component={Link} href="/admin/rappels" size="small">
                  Voir les rappels
                </Button>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button color="error" startIcon={<DeleteRoundedIcon />} onClick={() => setToDelete(detail)}>
                Supprimer
              </Button>
              <Box sx={{ flexGrow: 1 }} />
              <Button onClick={() => setDetail(null)}>Fermer</Button>
              <Button variant="contained" startIcon={<EditRoundedIcon />} onClick={() => openEdit(detail)}>
                Modifier
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Confirmation de suppression */}
      <Dialog open={Boolean(toDelete)} onClose={() => !busy && setToDelete(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Supprimer cette facture ?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            La facture <strong>{toDelete?.number}</strong> ainsi que ses rappels et analyses seront supprimés définitivement.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setToDelete(null)} disabled={busy}>
            Annuler
          </Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={busy}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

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
