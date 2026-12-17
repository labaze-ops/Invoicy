'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { apiRequest, DATA_CHANGED_EVENT } from '@/hooks/admin/api';
import { isInvoiceOverdue, type Invoice } from '@/hooks/admin/useInvoices';
import type { Reminder } from '@/hooks/admin/useReminders';
import type { BadgeKey } from './navigation';

type Badges = Record<BadgeKey, number>;

const EMPTY: Badges = { overdueInvoices: 0, pendingReminders: 0, clientsWithoutEmail: 0 };

interface ApiInvoiceLite {
  invoice_number: string;
  amount_ttc: string;
  statut: Invoice['status'];
  due_date: string | null;
}

export default function useAdminBadges(enabled: boolean): Badges {
  const pathname = usePathname();
  const [badges, setBadges] = useState<Badges>(EMPTY);

  const refresh = useCallback(async () => {
    try {
      const [invoices, reminders, clients] = await Promise.all([
        apiRequest<ApiInvoiceLite[]>('/invoices/mine'),
        apiRequest<Reminder[]>('/reminders'),
        apiRequest<{ email: string | null }[]>('/clients'),
      ]);
      setBadges({
        overdueInvoices: invoices.filter(i =>
          isInvoiceOverdue({ status: i.statut, dueDate: i.due_date ?? '' } as Invoice)
        ).length,
        pendingReminders: reminders.filter(r => r.status === 'pending').length,
        clientsWithoutEmail: clients.filter(c => !c.email).length,
      });
    } catch {
      setBadges(EMPTY);
    }
  }, []);

  useEffect(() => {
    if (enabled) void refresh();
  }, [enabled, pathname, refresh]);

  useEffect(() => {
    if (!enabled) return;
    window.addEventListener(DATA_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, refresh);
  }, [enabled, refresh]);

  return badges;
}
