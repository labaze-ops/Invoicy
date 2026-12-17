'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useProfile, useInvoices } from '@/hooks/admin';
import { isInvoiceOverdue } from '@/hooks/admin/useInvoices';
import {
  PageStack,
  EmptyState,
  InvoiceStatusChip,
  SectionCard,
  StatCard,
  dueLabel,
  formatCurrency,
  formatDate,
} from '../ui';

const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

const parseCreated = (value?: string) => (value ? new Date(value.replace(' ', 'T')) : null);

const euro = (value: unknown) => formatCurrency(Number(value));

const compact = (value: number) =>
  new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

export default function Dashboard() {
  const { stats, fetchStats } = useProfile();
  const { invoices, loading, fetchInvoices } = useInvoices();

  useEffect(() => {
    void fetchStats();
    void fetchInvoices();
  }, [fetchStats, fetchInvoices]);

  const data = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = invoices.filter(i => isInvoiceOverdue(i));
    const paid = invoices.filter(i => i.status === 'paid');
    const open = invoices.filter(i => i.status === 'sent' && !isInvoiceOverdue(i));
    const sum = (list: typeof invoices) => list.reduce((total, i) => total + i.amount, 0);

    const statusData = [
      { name: 'Brouillons', value: invoices.filter(i => i.status === 'draft').length, fill: '#9aa5c4' },
      { name: 'Envoyées', value: open.length, fill: '#2f5bea' },
      { name: 'En retard', value: overdue.length, fill: '#e5484d' },
      { name: 'Payées', value: paid.length, fill: '#1fa971' },
      { name: 'Annulées', value: invoices.filter(i => i.status === 'cancelled').length, fill: '#cfd5e6' },
    ].filter(d => d.value > 0);

    const monthly = Array.from({ length: 12 }, (_, offset) => {
      const date = new Date(today.getFullYear(), today.getMonth() - 11 + offset, 1);
      const inMonth = invoices.filter(i => {
        const created = parseCreated(i.createdAt);
        return created && created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth();
      });
      return {
        month: MONTHS[date.getMonth()],
        paid: sum(inMonth.filter(i => i.status === 'paid')),
        pending: sum(inMonth.filter(i => i.status !== 'paid' && i.status !== 'cancelled')),
      };
    });

    const trend = Array.from({ length: 30 }, (_, offset) => {
      const date = new Date(today);
      date.setDate(today.getDate() - 29 + offset);
      return {
        day: `${date.getDate()}/${date.getMonth() + 1}`,
        amount: sum(invoices.filter(i => parseCreated(i.createdAt)?.toDateString() === date.toDateString())),
      };
    });

    const toWatch = invoices
      .filter(i => i.status !== 'paid' && i.status !== 'cancelled' && i.status !== 'draft' && i.dueDate)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);

    const closed = invoices.filter(i => i.status !== 'draft' && i.status !== 'cancelled');

    return {
      overdue,
      paidTotal: sum(paid),
      openTotal: sum(open),
      overdueTotal: sum(overdue),
      paymentRate: closed.length ? Math.round((paid.length / closed.length) * 100) : 0,
      statusData,
      monthly,
      trend,
      toWatch,
    };
  }, [invoices]);

  const initialLoading = loading && invoices.length === 0;
  const aiScore = stats.aiScore ?? 0;
  const aiColor = aiScore > 70 ? '#1fa971' : aiScore > 40 ? '#f5a524' : '#e5484d';

  if (initialLoading) {
    return (
      <Grid container spacing={2.5}>
        {[0, 1, 2, 3].map(i => (
          <Grid item xs={12} sm={6} lg={3} key={i}>
            <Skeleton variant="rounded" height={104} />
          </Grid>
        ))}
        <Grid item xs={12} md={8}>
          <Skeleton variant="rounded" height={340} />
        </Grid>
        <Grid item xs={12} md={4}>
          <Skeleton variant="rounded" height={340} />
        </Grid>
      </Grid>
    );
  }

  if (invoices.length === 0) {
    return (
      <SectionCard>
        <EmptyState
          icon={<ReceiptLongRoundedIcon />}
          title="Bienvenue sur Invoicy"
          description="Créez votre première facture pour voir apparaître ici vos statistiques, graphiques et analyses IA."
          action={
            <Button component={Link} href="/admin/invoices?new=1" variant="contained">
              Créer ma première facture
            </Button>
          }
        />
      </SectionCard>
    );
  }

  return (
    <PageStack>
      {data.overdue.length > 0 && (
        <Alert
          severity="error"
          action={
            <Button component={Link} href="/admin/rappels" color="inherit" size="small">
              Relancer
            </Button>
          }
        >
          {data.overdue.length} facture(s) en retard pour un total de <strong>{formatCurrency(data.overdueTotal)}</strong>
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Encaissé" value={formatCurrency(data.paidTotal)} icon={<PaymentsRoundedIcon />} color="#1fa971" hint={`${data.paymentRate}% de factures payées`} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="À encaisser" value={formatCurrency(data.openTotal)} icon={<HourglassTopRoundedIcon />} color="#2f5bea" hint="Factures envoyées dans les délais" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="En retard" value={formatCurrency(data.overdueTotal)} icon={<WarningAmberRoundedIcon />} color="#e5484d" hint={`${data.overdue.length} facture(s)`} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Factures émises" value={invoices.length} icon={<ReceiptLongRoundedIcon />} color="#b5179e" hint="Tous statuts confondus" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <SectionCard title="Facturation sur 12 mois" subtitle="Montants payés et en attente par mois de création">
            <Box sx={{ height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf8" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
                  <Tooltip formatter={euro} cursor={{ fill: 'rgba(47,91,234,0.06)' }} />
                  <Legend />
                  <Bar dataKey="paid" name="Payé" stackId="a" fill="#1fa971" />
                  <Bar dataKey="pending" name="En attente" stackId="a" fill="#2f5bea" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <SectionCard title="Répartition des statuts" subtitle="Nombre de factures par statut" sx={{ height: '100%' }}>
            <Box sx={{ height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
                    {data.statusData.map(entry => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>
        </Grid>

        <Grid item xs={12} lg={8}>
          <SectionCard title="Facturé ces 30 derniers jours" subtitle="Montant total émis par jour">
            <Box sx={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf8" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} interval={4} />
                  <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
                  <Tooltip formatter={euro} />
                  <Line type="monotone" dataKey="amount" name="Facturé" stroke="#6c3ce0" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <SectionCard title="Santé financière IA" subtitle="Basée sur le risque de vos factures analysées" sx={{ height: '100%' }}>
            <Stack spacing={2}>
              <Stack direction="row" alignItems="baseline" spacing={1}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: aiColor }}>
                  {aiScore}
                </Typography>
                <Typography color="text.secondary">/ 100</Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={aiScore}
                sx={{ height: 10, borderRadius: 5, backgroundColor: '#e9edf8', '& .MuiLinearProgress-bar': { backgroundColor: aiColor } }}
              />
              <Typography color="text.secondary">
                {aiScore === 0
                  ? "Aucune facture analysée pour l'instant."
                  : aiScore > 70
                  ? 'Excellente santé financière.'
                  : aiScore > 40
                  ? 'À surveiller : certaines factures sont risquées.'
                  : 'Attention requise : plusieurs factures à risque élevé.'}
              </Typography>
              <Button component={Link} href="/admin/analyse-ia" variant="outlined" startIcon={<AutoAwesomeRoundedIcon />}>
                Ouvrir l&apos;analyse IA
              </Button>
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>

      <SectionCard
        title="Factures à surveiller"
        subtitle="Prochaines échéances et retards"
        noPadding
        action={
          <Button component={Link} href="/admin/invoices" endIcon={<ArrowForwardRoundedIcon />}>
            Tout voir
          </Button>
        }
      >
        {data.toWatch.length === 0 ? (
          <Typography color="text.secondary" sx={{ px: 2.5, pb: 3 }}>
            Rien à surveiller : toutes vos factures envoyées sont réglées.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Numéro</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell align="right">Montant</TableCell>
                  <TableCell>Échéance</TableCell>
                  <TableCell>Statut</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.toWatch.map(invoice => (
                  <TableRow key={invoice.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{invoice.number}</TableCell>
                    <TableCell>{invoice.clientName || '—'}</TableCell>
                    <TableCell align="right">{formatCurrency(invoice.amount)}</TableCell>
                    <TableCell>
                      {formatDate(invoice.dueDate)}{' '}
                      <Chip label={dueLabel(invoice)} size="small" variant="outlined" sx={{ ml: 0.5 }} />
                    </TableCell>
                    <TableCell>
                      <InvoiceStatusChip invoice={invoice} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SectionCard>
    </PageStack>
  );
}
