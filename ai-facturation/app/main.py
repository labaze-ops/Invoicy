import logging
import os
import time

import mysql.connector

from .reminder import process_reminders


def main() -> None:
    logging.basicConfig(
        level=os.getenv("LOG_LEVEL", "INFO").upper(),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    try:
        interval = int(os.getenv("REMINDER_INTERVAL_SECONDS", "3600"))
    except ValueError as error:
        raise RuntimeError("REMINDER_INTERVAL_SECONDS must be an integer") from error
    if interval < 1:
        raise RuntimeError("REMINDER_INTERVAL_SECONDS must be greater than zero")

    while True:
        try:
            process_reminders()
        except mysql.connector.Error:
            logging.getLogger(__name__).exception("Database error while processing reminders.")
            time.sleep(min(interval, 60))
            continue
        time.sleep(interval)


if __name__ == "__main__":
    main()
