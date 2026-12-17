"use client";

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Invoices } from "@/type/Invoices";

interface InvoiceShowModalProps {
  open: boolean;
  onClose: () => void;
  invoices: Invoices | null;
  onInvoiceUpdated: (invoice: Invoices) => void;
}

export default function InvoiceShowModal({
  open,
  onClose,
  invoices,
  onInvoiceUpdated,
}: InvoiceShowModalProps) {
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setDueDate(invoices?.dueDate ?? "");
    setErrorMessage("");
  }, [invoices]);

  if (!invoices) {
    return null;
  }

  const handleSaveDueDate = async () => {
    if (!invoices.id || !dueDate) {
      setErrorMessage("Sélectionnez une date d’échéance valide.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    try {
      const response = await fetch(
        `${process.env.API_URL}/invoices/${invoices.id}/due-date`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ dueDate }),
        },
      );
      if (!response.ok) {
        throw new Error(`Impossible d'enregistrer la date (HTTP ${response.status}).`);
      }

      onInvoiceUpdated({ ...invoices, dueDate });
    } catch (error) {
      console.error("Failed to save invoice due date.", error);
      setErrorMessage(
        "La date d’échéance n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Détails de la facture</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ pt: 1 }}>
          <Typography>
            Client :{" "}
            {invoices.client
              ? `${invoices.client.firstName} ${invoices.client.lastName}`
              : "Non renseigné"}
          </Typography>
          <Typography>Montant : {invoices.amountTtc} €</Typography>
          <Typography>Statut : {invoices.statut}</Typography>
          <Typography>N° de facture : {invoices.invoiceNumber}</Typography>
          <TextField
            label="Date d’échéance"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ "aria-label": "Date d’échéance de la facture" }}
            fullWidth
          />
          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Fermer</Button>
        <Button
          onClick={handleSaveDueDate}
          variant="contained"
          disabled={saving || !dueDate || dueDate === invoices.dueDate}
        >
          {saving ? "Enregistrement…" : "Enregistrer l’échéance"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
