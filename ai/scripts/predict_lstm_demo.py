"""Export LSTM predictions in the CSV format consumed by the Express dashboard."""
import csv
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from tensorflow.keras.models import load_model

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "demo" / "electricity_usage.csv"
MODELS = ROOT / "models"
RESULTS = ROOT / "data" / "results"
HISTORY = RESULTS / "history"
LOOKBACK = 14


def classify(change_ratio: float) -> str:
    if change_ratio <= -0.30:
        return "🚨 위험"
    if change_ratio <= -0.15:
        return "⚠️ 경고(급감)"
    if change_ratio >= 0.30:
        return "⚠️ 경고(급증)"
    return "✅ 정상"


def write_csv(path: Path, rows: list[dict], fields: list[str]) -> None:
    with path.open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    model_path = MODELS / "demo_lstm.keras"
    scaler_path = MODELS / "demo_lstm_scalers.pkl"
    if not DATA.exists() or not model_path.exists() or not scaler_path.exists():
        raise SystemExit("Run preprocessing and train_lstm_demo.py before LSTM inference.")
    model, scalers = load_model(model_path), joblib.load(scaler_path)
    data = pd.read_csv(DATA, parse_dates=["date"]).sort_values(["house_id", "date"])
    RESULTS.mkdir(exist_ok=True)
    HISTORY.mkdir(exist_ok=True)
    summaries = []

    for house_id, group in data.groupby("house_id", sort=True):
        group = group.reset_index(drop=True)
        if len(group) <= LOOKBACK:
            continue
        scaler = scalers[house_id]
        scaled = scaler.transform(group[["electricity_kwh"]]).flatten()
        features = np.array([scaled[index - LOOKBACK:index] for index in range(LOOKBACK, len(group))]).reshape(-1, LOOKBACK, 1)
        predictions_scaled = model.predict(features, verbose=0).flatten()
        history = []
        for index, prediction_scaled in zip(range(LOOKBACK, len(group)), predictions_scaled):
            predicted = scaler.inverse_transform([[prediction_scaled]])[0][0]
            actual = float(group.loc[index, "electricity_kwh"])
            change_ratio = (actual - predicted) / predicted if predicted else 0.0
            history.append({
                "날짜": group.loc[index, "date"].date().isoformat(),
                "예측값": round(predicted, 2), "실제값": round(actual, 2),
                "차이": round(abs(actual - predicted), 2), "변화율": round(change_ratio * 100, 1),
                "상태": classify(change_ratio), "데이터품질": group.loc[index, "data_quality"],
            })
        latest = history[-1]
        dong, ho = house_id.split("_")
        write_csv(HISTORY / f"{dong}_{ho}_electricity_history.csv", history, list(latest))
        summaries.append({"세대": f"{house_id}_electricity", **latest})

    write_csv(RESULTS / "today_summary.csv", summaries, list(summaries[0]))
    print(f"Exported {len(summaries)} LSTM dashboard predictions.")


if __name__ == "__main__":
    main()
