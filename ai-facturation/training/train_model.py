import pickle
from pathlib import Path

DATASET = Path(__file__).with_name("client_behavior.csv")
MODEL_PATH = Path(__file__).resolve().parents[1] / "model" / "model.pkl"
REQUIRED_COLUMNS = {
    "nb_invoices",
    "avg_late_days",
    "on_time_ratio",
    "country_code",
    "will_pay_late",
}

if not DATASET.is_file():
    raise SystemExit(
        f"Dataset absent: {DATASET}. Fournissez un CSV documenté avant d'entraîner le modèle."
    )

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

data = pd.read_csv(DATASET)
missing_columns = REQUIRED_COLUMNS.difference(data.columns)
if missing_columns:
    raise SystemExit(f"Colonnes manquantes dans le dataset: {', '.join(sorted(missing_columns))}")
if data.empty or data["will_pay_late"].nunique() < 2:
    raise SystemExit("Le dataset doit contenir des exemples des deux classes de paiement.")

features = data[["nb_invoices", "avg_late_days", "on_time_ratio", "country_code"]].copy()
target = data["will_pay_late"]
preprocessor = ColumnTransformer(
    [
        ("country", OneHotEncoder(handle_unknown="ignore"), ["country_code"]),
    ],
    remainder="passthrough",
)
model = make_pipeline(
    preprocessor,
    RandomForestClassifier(class_weight="balanced", random_state=42),
)
model.fit(features, target)

MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
with MODEL_PATH.open("wb") as model_file:
    pickle.dump(model, model_file)

print(f"Modèle entraîné et sauvegardé dans {MODEL_PATH}.")
