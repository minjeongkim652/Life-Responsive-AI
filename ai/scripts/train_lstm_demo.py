"""Train and evaluate a reproducible LSTM on cleaned, non-personal demo data."""
from pathlib import Path
import random

import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
import tensorflow as tf
from tensorflow.keras import Sequential
from tensorflow.keras.layers import Dense, LSTM

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "data" / "demo" / "electricity_usage.csv"
MODELS = ROOT / "models"
RESULTS = ROOT / "data" / "results"
LOOKBACK = 14
TRAIN_RATIO = 0.8
SEED = 20261017


def make_sequences(values: np.ndarray, start: int, end: int) -> tuple[np.ndarray, np.ndarray, list[int]]:
    features, labels, positions = [], [], []
    for target in range(max(LOOKBACK, start), end):
        features.append(values[target - LOOKBACK:target])
        labels.append(values[target])
        positions.append(target)
    return np.array(features).reshape(-1, LOOKBACK, 1), np.array(labels), positions


def main() -> None:
    if not INPUT.exists():
        raise SystemExit("Clean data is missing. Run generate_demo_data.py and preprocess_demo_data.py first.")
    random.seed(SEED)
    np.random.seed(SEED)
    tf.keras.utils.set_random_seed(SEED)

    data = pd.read_csv(INPUT, parse_dates=["date"]).sort_values(["house_id", "date"])
    train_x, train_y, validation_rows, scalers = [], [], [], {}
    for house_id, group in data.groupby("house_id", sort=True):
        group = group.reset_index(drop=True)
        split = int(len(group) * TRAIN_RATIO)
        if split <= LOOKBACK or len(group) - split < 1:
            raise SystemExit(f"{house_id} does not have enough observations.")
        scaler = MinMaxScaler()
        scaler.fit(group.loc[:split - 1, ["electricity_kwh"]])  # avoid validation leakage
        scaled = scaler.transform(group[["electricity_kwh"]]).flatten()
        x_train, y_train, _ = make_sequences(scaled, LOOKBACK, split)
        x_valid, _, valid_positions = make_sequences(scaled, split, len(group))
        train_x.append(x_train)
        train_y.append(y_train)
        scalers[house_id] = scaler
        for feature, position in zip(x_valid, valid_positions):
            validation_rows.append((house_id, group.iloc[position], feature))

    model = Sequential([LSTM(32, input_shape=(LOOKBACK, 1)), Dense(1)])
    model.compile(optimizer="adam", loss="mse")
    model.fit(np.concatenate(train_x), np.concatenate(train_y), epochs=40, batch_size=16, verbose=0)

    predictions = model.predict(np.array([row[2] for row in validation_rows]), verbose=0).flatten()
    evaluation = []
    for (house_id, row, _), predicted_scaled in zip(validation_rows, predictions):
        predicted = scalers[house_id].inverse_transform([[predicted_scaled]])[0][0]
        actual = float(row["electricity_kwh"])
        evaluation.append({
            "date": row["date"].date().isoformat(), "house_id": house_id,
            "actual_kwh": round(actual, 2), "predicted_kwh": round(predicted, 2),
            "absolute_error": round(abs(actual - predicted), 2),
            "absolute_percentage_error": round(abs(actual - predicted) / actual * 100, 2),
            "scenario": row["scenario"], "data_quality": row["data_quality"],
        })

    MODELS.mkdir(exist_ok=True)
    RESULTS.mkdir(exist_ok=True)
    model.save(MODELS / "demo_lstm.keras")
    joblib.dump(scalers, MODELS / "demo_lstm_scalers.pkl")
    evaluation_frame = pd.DataFrame(evaluation)
    evaluation_frame.to_csv(RESULTS / "lstm_evaluation.csv", index=False, encoding="utf-8-sig")
    print(f"Trained on {sum(len(batch) for batch in train_x)} sequences.")
    print(f"Validation MAE: {evaluation_frame['absolute_error'].mean():.2f} kWh")
    print(f"Validation MAPE: {evaluation_frame['absolute_percentage_error'].mean():.2f}%")


if __name__ == "__main__":
    main()
