"""Compare the 7-day moving-average baseline against the LSTM on the same rows."""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "demo" / "electricity_usage.csv"
LSTM_EVALUATION = ROOT / "data" / "results" / "lstm_evaluation.csv"
RESULTS = ROOT / "data" / "results"


def metrics(frame: pd.DataFrame, prediction: str) -> pd.Series:
    errors = (frame["actual_kwh"] - frame[prediction]).abs()
    return pd.Series({
        "records": len(frame),
        "mae_kwh": round(errors.mean(), 2),
        "mape_percent": round((errors / frame["actual_kwh"] * 100).mean(), 2),
    })


def main() -> None:
    if not DATA.exists() or not LSTM_EVALUATION.exists():
        raise SystemExit("Run preprocessing and train_lstm_demo.py before comparing models.")
    usage = pd.read_csv(DATA, parse_dates=["date"]).sort_values(["house_id", "date"])
    usage["baseline_prediction"] = usage.groupby("house_id")["electricity_kwh"].transform(
        lambda series: series.shift(1).rolling(7, min_periods=7).mean()
    )
    evaluation = pd.read_csv(LSTM_EVALUATION, parse_dates=["date"])
    comparison = evaluation.merge(
        usage[["date", "house_id", "baseline_prediction"]], on=["date", "house_id"], how="left", validate="one_to_one"
    ).dropna(subset=["baseline_prediction"])
    comparison["lstm_wins"] = (
        (comparison["actual_kwh"] - comparison["predicted_kwh"]).abs()
        < (comparison["actual_kwh"] - comparison["baseline_prediction"]).abs()
    )

    summary = pd.DataFrame([
        {"model": "7-day moving average", **metrics(comparison, "baseline_prediction")},
        {"model": "LSTM", **metrics(comparison, "predicted_kwh")},
    ])
    scenario_summary = comparison.groupby("scenario").apply(
        lambda group: pd.Series({
            "records": len(group),
            "lstm_mae_kwh": round((group["actual_kwh"] - group["predicted_kwh"]).abs().mean(), 2),
            "baseline_mae_kwh": round((group["actual_kwh"] - group["baseline_prediction"]).abs().mean(), 2),
            "lstm_win_rate_percent": round(group["lstm_wins"].mean() * 100, 1),
        }),
        include_groups=False,
    ).reset_index()
    comparison.to_csv(RESULTS / "model_comparison_rows.csv", index=False, encoding="utf-8-sig")
    summary.to_csv(RESULTS / "model_comparison_summary.csv", index=False, encoding="utf-8-sig")
    scenario_summary.to_csv(RESULTS / "model_comparison_by_scenario.csv", index=False, encoding="utf-8-sig")
    print(summary.to_string(index=False))
    print("\nLSTM win rate by scenario")
    print(scenario_summary.to_string(index=False))


if __name__ == "__main__":
    main()
