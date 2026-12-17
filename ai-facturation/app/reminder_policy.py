STRICT_TONE_AFTER_DAYS = 30


def select_reminder_tone(days_overdue: int) -> str:
    if days_overdue < 0:
        raise ValueError("days_overdue cannot be negative")
    return "strict" if days_overdue >= STRICT_TONE_AFTER_DAYS else "friendly"
