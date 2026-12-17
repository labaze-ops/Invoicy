'use client';

import type { ReactNode } from 'react';
import { Box, Chip, Paper, Stack, Typography, type SxProps, type Theme } from '@mui/material';
import { isInvoiceOverdue, type Invoice } from '@/hooks/admin/useInvoices';

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value || 0);

export const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value.includes('T') || value.includes(' ') ? value.replace(' ', 'T') : `${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('fr-FR');
};

export type DisplayStatus = Invoice['status'];

export const invoiceStatusMeta: Record<DisplayStatus, { label: string; color: 'default' | 'info' | 'success' | 'error' | 'warning' }> = {
  draft: { label: 'Brouillon', color: 'default' },
  sent: { label: 'Envoyée', color: 'info' },
  overdue: { label: 'En retard', color: 'error' },
  paid: { label: 'Payée', color: 'success' },
  cancelled: { label: 'Annulée', color: 'default' },
};

export const displayStatus = (invoice: Invoice): DisplayStatus =>
  isInvoiceOverdue(invoice) ? 'overdue' : invoice.status;

export const daysUntil = (value?: string | null): number | null => {
  if (!value) return null;
  const due = new Date(`${value.slice(0, 10)}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86400000);
};

export const dueLabel = (invoice: Invoice): string => {
  const days = daysUntil(invoice.dueDate);
  if (days === null || invoice.status === 'paid' || invoice.status === 'cancelled') return '';
  if (days === 0) return "Échéance aujourd'hui";
  return days > 0 ? `Dans ${days} j` : `Retard de ${Math.abs(days)} j`;
};

export function InvoiceStatusChip({ invoice }: { invoice: Invoice }) {
  const meta = invoiceStatusMeta[displayStatus(invoice)];
  return <Chip label={meta.label} color={meta.color} size="small" variant={meta.color === 'default' ? 'outlined' : 'filled'} />;
}

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  color?: string;
  hint?: ReactNode;
}

export function StatCard({ label, value, icon, color = '#2f5bea', hint }: StatCardProps) {
  return (
    <Paper sx={{ p: 2.5, height: '100%', position: 'relative', overflow: 'hidden' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {label}
          </Typography>
          <Typography variant="h5" sx={{ mt: 0.75, fontWeight: 800 }} noWrap>
            {value}
          </Typography>
          {hint && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {hint}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 46,
            height: 46,
            flexShrink: 0,
            borderRadius: '14px',
            display: 'grid',
            placeItems: 'center',
            color,
            backgroundColor: `${color}1f`,
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  noPadding?: boolean;
  sx?: SxProps<Theme>;
}

export function SectionCard({ title, subtitle, action, children, noPadding, sx }: SectionCardProps) {
  return (
    <Paper sx={{ overflow: 'hidden', ...sx }}>
      {(title || action) && (
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={2}
          sx={{ px: 2.5, pt: 2.25, pb: noPadding ? 1.75 : 0 }}
        >
          <Box>
            {title && <Typography variant="h6">{title}</Typography>}
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          {action}
        </Stack>
      )}
      <Box sx={noPadding ? undefined : { p: 2.5, pt: title ? 2 : 2.5 }}>{children}</Box>
    </Paper>
  );
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Stack alignItems="center" spacing={1.5} sx={{ py: 6, px: 2, textAlign: 'center' }}>
      <Box
        sx={{
          width: 68,
          height: 68,
          borderRadius: '22px',
          display: 'grid',
          placeItems: 'center',
          color: 'primary.main',
          backgroundColor: 'rgba(47,91,234,0.1)',
          '& svg': { fontSize: 34 },
        }}
      >
        {icon}
      </Box>
      <Typography variant="h6">{title}</Typography>
      {description && (
        <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
          {description}
        </Typography>
      )}
      {action}
    </Stack>
  );
}

// Un Stack écraserait la marge négative des Grid : on utilise un flex + gap.
export function PageStack({ children }: { children: ReactNode }) {
  return <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>{children}</Box>;
}
