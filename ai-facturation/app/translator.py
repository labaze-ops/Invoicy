from pathlib import Path

_ENGLISH_COUNTRIES = {
    "australia",
    "ireland",
    "new zealand",
    "uk",
    "united kingdom",
    "united states",
    "usa",
    "us",
}

_SUPPORTED_LANGUAGES = {"en", "fr"}
_SUPPORTED_TONES = {"friendly", "strict"}
_TEMPLATE_DIR = Path(__file__).resolve().parents[1] / "templates"


def get_language_from_country(country: str | None) -> str:
    normalized_country = (country or "").strip().casefold()
    return "en" if normalized_country in _ENGLISH_COUNTRIES else "fr"


def get_template_path(language: str, tone: str) -> Path:
    if language not in _SUPPORTED_LANGUAGES:
        raise ValueError(f"Unsupported reminder language: {language}")
    if tone not in _SUPPORTED_TONES:
        raise ValueError(f"Unsupported reminder tone: {tone}")

    path = _TEMPLATE_DIR / f"reminder_{tone}_{language}.txt"
    if not path.is_file():
        raise FileNotFoundError(f"Reminder template not found: {path}")
    return path
