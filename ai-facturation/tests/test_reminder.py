import unittest
from datetime import date
from unittest.mock import Mock

from app.reminder import process_reminders
from app.reminder_policy import select_reminder_tone
from app.translator import get_language_from_country, get_template_path


class ReminderPolicyTest(unittest.TestCase):
    def test_selects_tone_at_explicit_threshold(self):
        self.assertEqual("friendly", select_reminder_tone(7))
        self.assertEqual("strict", select_reminder_tone(30))

    def test_rejects_negative_days_overdue(self):
        with self.assertRaises(ValueError):
            select_reminder_tone(-1)

    def test_uses_only_languages_with_templates(self):
        self.assertEqual("en", get_language_from_country(" USA "))
        self.assertEqual("fr", get_language_from_country("Allemagne"))
        self.assertTrue(get_template_path("en", "strict").is_file())


class ReminderProcessingTest(unittest.TestCase):
    def test_sends_and_marks_a_due_invoice_once(self):
        invoice = {
            "id": 42,
            "invoice_number": "INV-42",
            "due_date": date(2026, 1, 1),
            "client_firstname": "Camille",
            "company_name": "Atelier",
            "email": "client@example.test",
            "country": "France",
        }
        cursor = Mock()
        cursor.fetchall.return_value = [invoice]
        cursor.fetchone.return_value = invoice
        cursor.rowcount = 1
        connection = Mock()
        connection.cursor.return_value = cursor
        sender = Mock()

        sent = process_reminders(
            connection_factory=lambda: connection,
            email_sender=sender,
            today=date(2026, 1, 8),
            delivery_enabled=True,
        )

        self.assertEqual(1, sent)
        sender.assert_called_once()
        self.assertIn("INV-42", sender.call_args.args[2])
        self.assertEqual(2, connection.commit.call_count)
        update_query = cursor.execute.call_args_list[-1].args[0]
        self.assertIn("reminder_sent_at IS NULL", update_query)
        self.assertIn("rappel envoyé", update_query)
        connection.close.assert_called_once()

    def test_does_not_connect_when_delivery_is_disabled(self):
        connection_factory = Mock(side_effect=AssertionError("database should not be queried"))

        sent = process_reminders(
            connection_factory=connection_factory,
            today=date(2026, 1, 8),
            delivery_enabled=False,
        )

        self.assertEqual(0, sent)
        connection_factory.assert_not_called()


if __name__ == "__main__":
    unittest.main()
