'use client';

import { useState, useCallback } from 'react';
import { apiRequest, errorMessage, notifyDataChanged } from './api';

export interface ClientStats {
  invoiceCount: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  overdueCount: number;
}

export interface Client {
  id: number;
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  town: string;
  stats: ClientStats;
}

export interface ClientFormData {
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  town: string;
}

interface ApiClient {
  id: number;
  company_name: string;
  firstname: string | null;
  lastname: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  town: string | null;
  stats: {
    invoice_count: number;
    total_amount: number;
    paid_amount: number;
    outstanding_amount: number;
    overdue_count: number;
  };
}

const fromApi = (c: ApiClient): Client => ({
  id: c.id,
  companyName: c.company_name ?? '',
  firstName: c.firstname ?? '',
  lastName: c.lastname ?? '',
  email: c.email ?? '',
  phone: c.phone ?? '',
  country: c.country ?? '',
  town: c.town ?? '',
  stats: {
    invoiceCount: c.stats.invoice_count,
    totalAmount: c.stats.total_amount,
    paidAmount: c.stats.paid_amount,
    outstandingAmount: c.stats.outstanding_amount,
    overdueCount: c.stats.overdue_count,
  },
});

const toApi = (data: ClientFormData) => ({
  company_name: data.companyName,
  firstname: data.firstName,
  lastname: data.lastName,
  email: data.email,
  phone: data.phone,
  country: data.country,
  town: data.town,
});

export const clientLabel = (client: Pick<Client, 'companyName' | 'firstName' | 'lastName'>) =>
  client.companyName || `${client.firstName} ${client.lastName}`.trim();

const useClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<ApiClient[]>('/clients');
      setClients(data.map(fromApi));
    } catch (err) {
      setError(errorMessage(err, 'Erreur lors du chargement des clients'));
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createClient = useCallback(async (data: ClientFormData) => {
    const created = fromApi(await apiRequest<ApiClient>('/clients', { method: 'POST', body: JSON.stringify(toApi(data)) }));
    setClients(prev => [...prev, created].sort((a, b) => clientLabel(a).localeCompare(clientLabel(b))));
    notifyDataChanged();
    return created;
  }, []);

  const updateClient = useCallback(async (id: number, data: ClientFormData) => {
    const updated = fromApi(await apiRequest<ApiClient>(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(toApi(data)) }));
    setClients(prev => prev.map(c => (c.id === id ? updated : c)));
    notifyDataChanged();
    return updated;
  }, []);

  const deleteClient = useCallback(async (id: number) => {
    await apiRequest(`/clients/${id}`, { method: 'DELETE' });
    setClients(prev => prev.filter(c => c.id !== id));
    notifyDataChanged();
  }, []);

  return { clients, loading, error, fetchClients, createClient, updateClient, deleteClient };
};

export default useClients;
