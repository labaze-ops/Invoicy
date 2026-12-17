'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  LinearProgress,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';
import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import { useAIAnalytics, useInvoices } from '@/hooks/admin';
import type { AIAnalysis } from '@/hooks/admin/useAIAnalytics';
import { EmptyState, PageStack, SectionCard, StatCard, formatCurrency } from '../ui';

const riskMeta = (score: number) =>
  score < 30
    ? { label: 'Risque faible', color: '#1fa971', chip: 'success' as const }
    : score < 70
    ? { label: 'Risque moyen', color: '#f5a524', chip: 'warning' as const }
    : { label: 'Risque élevé', color: '#e5484d', chip: 'error' as const };

export default function AIIntegration() {
  const { analyses, loading, error, fetchAnalyses, analyzeInvoice } = useAIAnalytics();
  const { invoices, fetchInvoices } = useInvoices();
  const [selected, setSelected] = useState<AIAnalysis | null>(null);
  const [invoiceToAnalyze, setInvoiceToAnalyze] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    void fetchAnalyses();
    void fetchInvoices();
  }, [fetchAnalyses, fetchInvoices]);

  const unpaid = useMemo(
    () => invoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled'),
    [invoices]
  );
  const amountByInvoice = useMemo(() => new Map(invoices.map(i => [i.id, i.amount])), [invoices]);

  const runAnalysis = async (ids: number[]) => {
    setAnalyzing(true);
    setActionError(null);
    try {
      for (const id of ids) {
        await analyzeInvoice(id);
      }
      setInvoiceToAnalyze('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "L'analyse a échoué");
    } finally {
      setAnalyzing(false);
    }
  };

  const low = analyses.filter(a => a.riskScore < 30).length;
  const medium = analyses.filter(a => a.riskScore >= 30 && a.riskScore < 70).length;
  const high = analyses.filter(a => a.riskScore >= 70).length;
  const chartData = [...analyses]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 10)
    .map(a => ({ name: a.invoiceNumber, risk: a.riskScore }));

  return (
    <PageStack>
      {(error || actionError) && <Alert severity="error">{actionError ?? error}</Alert>}

      <SectionCard
        title="Lancer une analyse"
        subtitle="L'IA évalue le risque de retard de paiement et propose des actions"
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
          <TextField
            select
            size="small"
            label="Facture à analyser"
            value={invoiceToAnalyze}
            onChange={e => setInvoiceToAnalyze(e.target.value)}
            sx={{ minWidth: { md: 340 } }}
            disabled={unpaid.length === 0}
            helperText={unpaid.length === 0 ? 'Aucune facture impayée à analyser' : undefined}
          >
            {unpaid.map(invoice => (
              <MenuItem key={invoice.id} value={String(invoice.id)}>
                {invoice.number} — {invoice.clientName || 'Sans client'} ({formatCurrency(invoice.amount)})
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            startIcon={analyzing ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeRoundedIcon />}
            disabled={!invoiceToAnalyze || analyzing}
            onClick={() => runAnalysis([Number(invoiceToAnalyze)])}
          >
            Analyser
          </Button>
          <Button variant="outlined" disabled={unpaid.length === 0 || analyzing} onClick={() => runAnalysis(unpaid.map(i => i.id))}>
            Tout analyser ({unpaid.length})
          </Button>
        </Stack>
      </SectionCard>

      {loading && analyses.length === 0 ? (
        <Grid container spacing={2.5}>
          {[0, 1, 2, 3].map(i => (
            <Grid item xs={12} sm={6} lg={3} key={i}>
              <Skeleton variant="rounded" height={104} />
            </Grid>
          ))}
        </Grid>
      ) : analyses.length === 0 ? (
        <SectionCard>
          <EmptyState
            icon={<AutoAwesomeRoundedIcon />}
            title="Aucune analyse pour le moment"
            description="Sélectionnez une facture impayée ci-dessus pour obtenir son score de risque, une prévision de paiement et des recommandations."
          />
        </SectionCard>
      ) : (
        <>
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6} lg={3}>
              <StatCard label="Factures analysées" value={analyses.length} icon={<QueryStatsRoundedIcon />} color="#2f5bea" />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <StatCard label="Risque faible" value={low} icon={<VerifiedRoundedIcon />} color="#1fa971" />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <StatCard label="Risque moyen" value={medium} icon={<ReportProblemRoundedIcon />} color="#f5a524" />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <StatCard label="Risque élevé" value={high} icon={<ErrorOutlineRoundedIcon />} color="#e5484d" />
            </Grid>
          </Grid>

          <SectionCard title="Score de risque par facture" subtitle="Les 10 factures les plus risquées (0 = sûr, 100 = très risqué)">
            <Box sx={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf8" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                  <Tooltip formatter={value => [`${value}%`, 'Risque']} cursor={{ fill: 'rgba(47,91,234,0.06)' }} />
                  <Bar dataKey="risk" radius={[8, 8, 0, 0]}>
                    {chartData.map(entry => (
                      <Cell key={entry.name} fill={riskMeta(entry.risk).color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>

          <Grid container spacing={2.5}>
            {[...analyses]
              .sort((a, b) => b.riskScore - a.riskScore)
              .map(analysis => {
                const meta = riskMeta(analysis.riskScore);
                const amount = analysis.invoiceId ? amountByInvoice.get(analysis.invoiceId) : undefined;
                return (
                  <Grid item xs={12} md={6} xl={4} key={analysis.id}>
                    <Paper sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="h6">{analysis.invoiceNumber}</Typography>
                          {amount !== undefined && (
                            <Typography variant="body2" color="text.secondary">
                              {formatCurrency(amount)}
                            </Typography>
                          )}
                        </Box>
                        <Chip label={meta.label} color={meta.chip} size="small" />
                      </Stack>

                      <Box>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" color="text.secondary">
                            Score de risque
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 800, color: meta.color }}>
                            {analysis.riskScore}%
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={analysis.riskScore}
                          sx={{ height: 8, borderRadius: 4, backgroundColor: '#e9edf8', '& .MuiLinearProgress-bar': { backgroundColor: meta.color } }}
                        />
                      </Box>

                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <Chip
                          size="small"
                          variant="outlined"
                          label={`Paiement probable : ${Math.round(analysis.paymentProbability * 100)}%`}
                        />
                        <Chip
                          size="small"
                          variant="outlined"
                          color={analysis.delayRiskDays > 0 ? 'warning' : 'default'}
                          label={analysis.delayRiskDays > 0 ? `Retard : ${analysis.delayRiskDays} j` : 'Dans les délais'}
                        />
                      </Stack>

                      {analysis.insights[0] && (
                        <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                          {analysis.insights[0]}
                        </Typography>
                      )}

                      <Button size="small" onClick={() => setSelected(analysis)} sx={{ alignSelf: 'flex-start' }}>
                        Voir le détail
                      </Button>
                    </Paper>
                  </Grid>
                );
              })}
          </Grid>
        </>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" component="span">
                  Analyse · {selected.invoiceNumber}
                </Typography>
                <Chip label={riskMeta(selected.riskScore).label} color={riskMeta(selected.riskScore).chip} size="small" />
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Prévision
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                {selected.suggestedAction || 'Aucune prévision disponible.'}
              </Typography>

              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Constats
              </Typography>
              <Stack spacing={1} sx={{ mb: 2 }}>
                {selected.insights.length === 0 && <Typography color="text.secondary">Aucun point d&apos;attention.</Typography>}
                {selected.insights.map(insight => (
                  <Stack key={insight} direction="row" spacing={1} alignItems="flex-start">
                    <ReportProblemRoundedIcon fontSize="small" sx={{ color: '#f5a524', mt: '2px' }} />
                    <Typography variant="body2">{insight}</Typography>
                  </Stack>
                ))}
              </Stack>

              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Recommandations
              </Typography>
              <Stack spacing={1}>
                {selected.recommendations.length === 0 && <Typography color="text.secondary">Aucune recommandation.</Typography>}
                {selected.recommendations.map(recommendation => (
                  <Stack key={recommendation} direction="row" spacing={1} alignItems="flex-start">
                    <LightbulbRoundedIcon fontSize="small" sx={{ color: '#2f5bea', mt: '2px' }} />
                    <Typography variant="body2">{recommendation}</Typography>
                  </Stack>
                ))}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button component={Link} href="/admin/rappels">
                Gérer les rappels
              </Button>
              <Box sx={{ flexGrow: 1 }} />
              <Button variant="contained" onClick={() => setSelected(null)}>
                Fermer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </PageStack>
  );
}
