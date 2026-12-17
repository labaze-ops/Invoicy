'use client';

import { useState, useCallback } from 'react';
import { apiRequest, errorMessage, notifyDataChanged } from './api';

export interface Invoice {
  id: number;
  number: string;
  clientId: number | null;
  clientName: string;
  clientEmail: string;
  description?: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'cancelled' | 'overdue';
  dueDate: string;
  createdAt?: string;
}

export interface InvoiceFormData {
  number?: string;
  clientId?: number | null;
  clientName?: string;
  description?: string;
  amount?: string | number;
  status?: Invoice['status'];
  dueDate?: string;
}

export const isInvoiceOverdue = (invoice: Invoice, now: Date = new Date()): boolean => {
  if (invoice.status === 'overdue') return true;
  if (invoice.status !== 'sent' || !invoice.dueDate) return false;
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  return new Date(invoice.dueDate) < startOfDay;
};

interface ApiInvoice {
  id: number;
  invoice_number: string;
  amount_ttc: string;
  description: string | null;
  statut: Invoice['status'];
  due_date: string | null;
  created_at: string;
  client: { id: number; name: string; email: string | null } | null;
}

const fromApi = (invoice: ApiInvoice): Invoice => ({
  id: invoice.id,
  number: invoice.invoice_number,
  clientId: invoice.client?.id ?? null,
  clientName: invoice.client?.name ?? '',
  clientEmail: invoice.client?.email ?? '',
  description: invoice.description ?? '',
  amount: parseFloat(invoice.amount_ttc),
  status: invoice.statut,
  dueDate: invoice.due_date ?? '',
  createdAt: invoice.created_at,
});

const toApi = (data: Record<string, unknown>) => {
  const body: Record<string, unknown> = {};
  if (data.number) body.invoice_number = data.number;
  if (data.clientId) body.client_id = data.clientId;
  else if (data.clientName) body.client_name = data.clientName;
  if (data.description !== undefined) body.description = data.description;
  if (data.amount !== undefined && data.amount !== '') body.amount_ttc = String(data.amount);
  if (data.status) body.statut = data.status;
  if (data.dueDate) body.due_date = data.dueDate;
  return body;
};

const useInvoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<ApiInvoice[]>('/invoices/mine');
      setInvoices(data.map(fromApi));
    } catch (err) {
      setError(errorMessage(err, 'Erreur lors du chargement des factures'));
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createInvoice = useCallback(async (invoice: Record<string, unknown>) => {
    const data = await apiRequest<ApiInvoice>('/invoices', {
      method: 'POST',
      body: JSON.stringify(toApi(invoice)),
    });
    const created = fromApi(data);
    setInvoices(prev => [created, ...prev]);
    notifyDataChanged();
    return created;
  }, []);

  const updateInvoice = useCallback(async (id: number, updates: Record<string, unknown>) => {
    const data = await apiRequest<ApiInvoice>(`/invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(toApi(updates)),
    });
    const updated = fromApi(data);
    setInvoices(prev => prev.map(inv => (inv.id === id ? updated : inv)));
    notifyDataChanged();
    return updated;
  }, []);

  const deleteInvoice = useCallback(async (id: number) => {
    await apiRequest(`/invoices/${id}`, { method: 'DELETE' });
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    notifyDataChanged();
  }, []);

  return {
    invoices,
    loading,
    error,
    fetchInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
  };
};

export default useInvoices;
