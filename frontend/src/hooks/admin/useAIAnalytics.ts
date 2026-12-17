'use client';

import { useState, useCallback } from 'react';
import { apiRequest, errorMessage } from './api';

export interface AIAnalysis {
  id: number;
  invoiceId?: number;
  invoiceNumber: string;
  riskScore: number;
  paymentProbability: number;
  delayRiskDays: number;
  insights: string[];
  recommendations: string[];
  suggestedAction: string;
}

const useAIAnalytics = () => {
  const [analyses, setAnalyses] = useState<AIAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalyses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAnalyses(await apiRequest<AIAnalysis[]>('/analytics/ai-analysis'));
    } catch (err) {
      setError(errorMessage(err, "Erreur lors du chargement des analyses"));
      setAnalyses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeInvoice = useCallback(
    async (invoiceId: number) => {
      await apiRequest(`/invoices/${invoiceId}/analyze`, { method: 'POST' });
      await fetchAnalyses();
    },
    [fetchAnalyses]
  );

  return {
    analyses,
    loading,
    error,
    fetchAnalyses,
    analyzeInvoice,
  };
};

export default useAIAnalytics;
