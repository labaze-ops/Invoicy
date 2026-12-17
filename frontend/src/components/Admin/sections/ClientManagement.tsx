'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  Avatar,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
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
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import NoteAddRoundedIcon from '@mui/icons-material/NoteAddRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import { useClients } from '@/hooks/admin';
import { clientLabel, type Client, type ClientFormData } from '@/hooks/admin/useClients';
import ClientFormDialog from '../ClientFormDialog';
import { EmptyState, PageStack, StatCard, formatCurrency } from '../ui';

type Filter = 'all' | 'no-email' | 'overdue';

export default function ClientManagement() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clients, loading, error, fetchClients, createClient, updateClient, deleteClient } = useClients();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [toDelete, setToDelete] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; severity: 'success' | 'error' } | null>(null);

  useEffect(() => {
    void fetchClients();
  }, [fetchClients]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null);
      setFormOpen(true);
      router.replace('/admin/clients');
    }
  }, [searchParams, router]);

  const totals = useMemo(
    () => ({
      withoutEmail: clients.filter(c => !c.email).length,
      revenue: clients.reduce((sum, c) => sum + c.stats.paidAmount, 0),
      outstanding: clients.reduce((sum, c) => sum + c.stats.outstandingAmount, 0),
      overdue: clients.filter(c => c.stats.overdueCount > 0).length,
    }),
    [clients]
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return clients.filter(client => {
      if (filter === 'no-email' && client.email) return false;
      if (filter === 'overdue' && client.stats.overdueCount === 0) return false;
      if (!term) return true;
      return [client.companyName, client.firstName, client.lastName, client.email, client.town].some(value =>
        value.toLowerCase().includes(term)
      );
    });
  }, [clients, search, filter]);

  const handleSubmit = async (data: ClientFormData) => {
    if (editing) {
      await updateClient(editing.id, data);
      setToast({ message: 'Client mis à jour', severity: 'success' });
    } else {
      await createClient(data);
      setToast({ message: 'Client créé', severity: 'success' });
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteClient(toDelete.id);
      setToast({ message: 'Client supprimé', severity: 'success' });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : 'Suppression impossible', severity: 'error' });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const openEdit = (client: Client) => {
    setEditing(client);
    setFormOpen(true);
  };

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Tous', count: clients.length },
    { key: 'no-email', label: 'Sans email', count: totals.withoutEmail },
    { key: 'overdue', label: 'Avec retard', count: totals.overdue },
  ];

  return (
    <PageStack>
      {error && <Alert severity="error">{error}</Alert>}

      {totals.withoutEmail > 0 && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={() => setFilter('no-email')}>
              Voir
            </Button>
          }
        >
          {totals.withoutEmail} client(s) sans adresse email : les relances automatiques ne peuvent pas leur être envoyées.
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Clients" value={clients.length} icon={<PeopleAltRoundedIcon />} color="#2f5bea" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Chiffre d'affaires encaissé" value={formatCurrency(totals.revenue)} icon={<PaymentsRoundedIcon />} color="#1fa971" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Impayés" value={formatCurrency(totals.outstanding)} icon={<HourglassTopRoundedIcon />} color="#f5a524" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Sans email" value={totals.withoutEmail} icon={<MailOutlineRoundedIcon />} color="#e5484d" hint="Relances impossibles" />
        </Grid>
      </Grid>

      <Paper sx={{ overflow: 'hidden' }}>
        <Stack spacing={2} sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between">
            <TextField
              size="small"
              placeholder="Rechercher une société, un contact, un email…"
              value={search}
              onChange={event => setSearch(event.target.value)}
              sx={{ minWidth: { md: 380 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
              Nouveau client
            </Button>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
            {filters.map(({ key, label, count }) => (
              <Chip
                key={key}
                label={`${label} (${count})`}
                clickable
                color={filter === key ? 'primary' : 'default'}
                variant={filter === key ? 'filled' : 'outlined'}
                onClick={() => setFilter(key)}
              />
            ))}
          </Stack>
        </Stack>

        {loading && clients.length === 0 ? (
          <Stack spacing={1} sx={{ p: 2.5, pt: 0 }}>
            {[0, 1, 2, 3].map(i => (
              <Skeleton key={i} variant="rounded" height={52} />
            ))}
          </Stack>
        ) : clients.length === 0 ? (
          <EmptyState
            icon={<PeopleAltRoundedIcon />}
            title="Aucun client pour l'instant"
            description="Ajoutez vos clients avec leur email : l'IA pourra les relancer automatiquement avant et après l'échéance de vos factures."
            action={
              <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
                Ajouter un client
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState icon={<SearchRoundedIcon />} title="Aucun résultat" description="Modifiez votre recherche ou le filtre." />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Client</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell align="right">Factures</TableCell>
                  <TableCell align="right">Encaissé</TableCell>
                  <TableCell align="right">Impayé</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map(client => (
                  <TableRow key={client.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar sx={{ width: 36, height: 36, fontSize: 14, bgcolor: 'rgba(47,91,234,0.12)', color: 'primary.main', fontWeight: 700 }}>
                          {(clientLabel(client)[0] ?? '?').toUpperCase()}
                        </Avatar>
                        <div>
                          <Typography sx={{ fontWeight: 700 }}>{clientLabel(client)}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {[client.town, client.country].filter(Boolean).join(', ') || '—'}
                          </Typography>
                        </div>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {client.email ? (
                        <Typography variant="body2">{client.email}</Typography>
                      ) : (
                        <Chip size="small" color="warning" icon={<ReportProblemRoundedIcon />} label="Email manquant" onClick={() => openEdit(client)} />
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {[`${client.firstName} ${client.lastName}`.trim(), client.phone].filter(Boolean).join(' · ')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {client.stats.invoiceCount}
                      {client.stats.overdueCount > 0 && (
                        <Chip size="small" color="error" label={`${client.stats.overdueCount} en retard`} sx={{ ml: 1 }} />
                      )}
                    </TableCell>
                    <TableCell align="right">{formatCurrency(client.stats.paidAmount)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {formatCurrency(client.stats.outstandingAmount)}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Nouvelle facture pour ce client">
                        <IconButton
                          size="small"
                          color="primary"
                          component={Link}
                          href={`/admin/invoices?new=1&client=${client.id}`}
                          aria-label="Nouvelle facture pour ce client"
                        >
                          <NoteAddRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Modifier">
                        <IconButton size="small" aria-label="Modifier le client" onClick={() => openEdit(client)}>
                          <EditRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton size="small" color="error" aria-label="Supprimer le client" onClick={() => setToDelete(client)}>
                          <DeleteRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <ClientFormDialog open={formOpen} client={editing} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} />

      <Dialog open={Boolean(toDelete)} onClose={() => !deleting && setToDelete(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Supprimer ce client ?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            La fiche de <strong>{toDelete ? clientLabel(toDelete) : ''}</strong> sera supprimée définitivement. Un client qui a des factures ne peut pas être supprimé.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setToDelete(null)} disabled={deleting}>
            Annuler
          </Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={deleting}>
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
