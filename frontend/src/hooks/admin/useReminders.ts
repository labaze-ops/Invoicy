'use client';

import { useState, useCallback } from 'react';
import { apiRequest, errorMessage, notifyDataChanged } from './api';

export interface Reminder {
  id: number;
  invoiceId?: number;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'sent' | 'failed';
  message?: string;
  createdAt?: string;
}

const useReminders = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReminders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReminders(await apiRequest<Reminder[]>('/reminders'));
    } catch (err) {
      setError(errorMessage(err, 'Erreur lors du chargement des rappels'));
      setReminders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createAutomaticReminders = useCallback(
    async (invoiceId: number) => {
      await apiRequest(`/invoices/${invoiceId}/reminders`, {
        method: 'POST',
        body: JSON.stringify({ auto: true }),
      });
      await fetchReminders();
      notifyDataChanged();
    },
    [fetchReminders]
  );

  const sendReminder = useCallback(async (reminderId: number) => {
    const response = await fetch(`/api/reminders/${reminderId}/send`, {
      method: 'POST',
      credentials: 'include',
    });
    const payload = await response.json();
    notifyDataChanged();
    if (payload.data) {
      setReminders(prev => prev.map(r => (r.id === reminderId ? (payload.data as Reminder) : r)));
    }
    if (!response.ok || !payload.success) {
      throw new Error("L'envoi a échoué : vérifiez l'adresse email du client");
    }
    return payload.data as Reminder;
  }, []);

  const deleteReminder = useCallback(async (reminderId: number) => {
    await apiRequest(`/reminders/${reminderId}`, { method: 'DELETE' });
    setReminders(prev => prev.filter(r => r.id !== reminderId));
    notifyDataChanged();
  }, []);

  return {
    reminders,
    loading,
    error,
    fetchReminders,
    createAutomaticReminders,
    sendReminder,
    deleteReminder,
  };
};

export default useReminders;
