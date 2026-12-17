import os
import smtplib
import ssl
from email.message import EmailMessage


def _mode() -> str:
    mode = os.getenv("SMTP_MODE", "disabled").strip().lower()
    if mode not in {"disabled", "maildev", "smtp"}:
        raise RuntimeError("SMTP_MODE must be disabled, maildev, or smtp")
    return mode


def is_delivery_enabled() -> bool:
    return _mode() != "disabled"


def send_email(to_address: str, subject: str, content: str) -> None:
    mode = _mode()
    if mode == "disabled":
        raise RuntimeError("Email delivery is disabled")

    from_address = os.getenv("EMAIL_FROM")
    if not from_address:
        raise RuntimeError("EMAIL_FROM must be configured")
    if not to_address:
        raise ValueError("A recipient email address is required")

    if mode == "maildev":
        host, port, use_ssl, use_starttls = "maildev", 1025, False, False
        username = password = None
    else:
        host = os.getenv("SMTP_HOST")
        if not host:
            raise RuntimeError("SMTP_HOST must be configured when SMTP_MODE=smtp")
        try:
            port = int(os.getenv("SMTP_PORT", "587"))
        except ValueError as error:
            raise RuntimeError("SMTP_PORT must be an integer") from error
        use_ssl = os.getenv("SMTP_USE_SSL", "false").lower() == "true"
        starttls_default = "false" if use_ssl else "true"
        use_starttls = os.getenv("SMTP_USE_STARTTLS", starttls_default).lower() == "true"
        if use_ssl and use_starttls:
            raise RuntimeError("SMTP_USE_SSL and SMTP_USE_STARTTLS cannot both be enabled")
        username = os.getenv("SMTP_USER")
        password = os.getenv("SMTP_PASSWORD")
        if bool(username) != bool(password):
            raise RuntimeError("SMTP_USER and SMTP_PASSWORD must be configured together")

    message = EmailMessage()
    message["From"] = from_address
    message["To"] = to_address
    message["Subject"] = subject
    message.set_content(content)

    if use_ssl:
        smtp_context = smtplib.SMTP_SSL(
            host,
            port,
            timeout=10,
            context=ssl.create_default_context(),
        )
    else:
        smtp_context = smtplib.SMTP(host, port, timeout=10)

    with smtp_context as smtp:
        if use_starttls:
            smtp.starttls(context=ssl.create_default_context())
        if username and password:
            smtp.login(username, password)
        smtp.send_message(message)
