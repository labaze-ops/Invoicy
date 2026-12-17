import logging
import smtplib
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable

from jinja2 import StrictUndefined, Template

from .db import get_connection
from .mailer import is_delivery_enabled, send_email
from .reminder_policy import select_reminder_tone
from .translator import get_language_from_country, get_template_path

logger = logging.getLogger(__name__)
REMINDER_AFTER_DAYS = 7

_INVOICE_FIELDS = """
    SELECT i.id, i.invoice_number, i.due_date,
           c.firstname AS client_firstname, c.company_name,
           c.email, c.country
    FROM invoices i
    INNER JOIN clients c ON c.id = i.client_id
"""

_FIND_DUE_INVOICES = _INVOICE_FIELDS + """
    WHERE i.statut IN ('en attente', 'non payée')
      AND i.due_date <= %s
      AND i.reminder_sent_at IS NULL
    ORDER BY i.due_date, i.id
"""

_LOCK_DUE_INVOICE = _INVOICE_FIELDS + """
    WHERE i.id = %s
      AND i.statut IN ('en attente', 'non payée')
      AND i.due_date <= %s
      AND i.reminder_sent_at IS NULL
    FOR UPDATE
"""


def _format_due_date(value: date | datetime) -> date:
    return value.date() if isinstance(value, datetime) else value


def _render_message(invoice: dict, today: date) -> tuple[str, str, str]:
    due_date = _format_due_date(invoice["due_date"])
    days_overdue = (today - due_date).days
    language = get_language_from_country(invoice.get("country"))
    tone = select_reminder_tone(days_overdue)
    template = Template(
        get_template_path(language, tone).read_text(encoding="utf-8"),
        undefined=StrictUndefined,
    )
    client_name = invoice.get("client_firstname") or invoice.get("company_name") or ""
    content = template.render(
        name=client_name,
        due_date=due_date.strftime("%d/%m/%Y"),
        invoice_number=invoice["invoice_number"],
    )
    subject = (
        f"Payment reminder - invoice {invoice['invoice_number']}"
        if language == "en"
        else f"Rappel de paiement - facture {invoice['invoice_number']}"
    )

    return invoice["email"], subject, content


def process_reminders(
    connection_factory: Callable | None = None,
    email_sender: Callable | None = None,
    today: date | None = None,
    delivery_enabled: bool | None = None,
) -> int:
    if delivery_enabled is None:
        delivery_enabled = is_delivery_enabled()
    if not delivery_enabled:
        logger.info("Reminder delivery is disabled; no invoices were processed.")
        return 0

    connection_factory = connection_factory or get_connection
    email_sender = email_sender or send_email
    today = today or date.today()
    cutoff_date = today - timedelta(days=REMINDER_AFTER_DAYS)
    connection = connection_factory()
    cursor = None
    sent_count = 0

    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(_FIND_DUE_INVOICES, (cutoff_date,))
        candidates = cursor.fetchall()
        connection.commit()

        for candidate in candidates:
            connection.start_transaction()
            cursor.execute(_LOCK_DUE_INVOICE, (candidate["id"], cutoff_date))
            invoice = cursor.fetchone()
            if invoice is None:
                connection.commit()
                continue

            recipient, subject, content = _render_message(invoice, today)
            try:
                email_sender(recipient, subject, content)
            except (OSError, smtplib.SMTPException, ValueError) as error:
                connection.rollback()
                logger.warning(
                    "Reminder delivery failed for invoice id %s (%s).",
                    invoice["id"],
                    type(error).__name__,
                )
                continue

            cursor.execute(
                """
                UPDATE invoices
                SET statut = 'rappel envoyé', reminder_sent_at = %s
                WHERE id = %s AND reminder_sent_at IS NULL
                """,
                (datetime.now(timezone.utc).replace(tzinfo=None), invoice["id"]),
            )
            if cursor.rowcount != 1:
                raise RuntimeError(f"Could not mark reminder as sent for invoice id {invoice['id']}")

            connection.commit()
            sent_count += 1
            logger.info("Sent reminder for invoice id %s.", invoice["id"])

        return sent_count
    finally:
        if cursor is not None:
            cursor.close()
        connection.close()
