"""Write transparent baseline-detector results consumed by the web demo.

The prediction is the mean of the prior seven days. This is intentionally simple:
the portfolio demo runs without a GPU, private data, or a hidden model artifact.
"""
import csv
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "data" / "demo" / "electricity_usage.csv"
RESULTS = ROOT / "data" / "results"
HISTORY = RESULTS / "history"


def status(change: float) -> str:
    if change <= -0.30:
        return "🚨 위험"
    if change <= -0.15:
        return "⚠️ 경고"
    return "✅ 정상"


def write_csv(path: Path, rows: list[dict], fields: list[str]) -> None:
    with path.open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    if not INPUT.exists():
        raise SystemExit("Demo data is missing. Run generate_demo_data.py first.")
    households = defaultdict(list)
    with INPUT.open(encoding="utf-8") as file:
        for row in csv.DictReader(file):
            households[row["house_id"]].append(row)

    RESULTS.mkdir(parents=True, exist_ok=True)
    HISTORY.mkdir(parents=True, exist_ok=True)
    summaries = []
    for house_id, observations in sorted(households.items()):
        observations.sort(key=lambda row: row["date"])
        if len(observations) < 8:
            raise SystemExit(f"{house_id} needs at least 8 observations.")
        history = []
        for index in range(7, len(observations)):
            prior_values = [float(row["electricity_kwh"]) for row in observations[index - 7:index]]
            predicted = sum(prior_values) / len(prior_values)
            actual = float(observations[index]["electricity_kwh"])
            change = (actual - predicted) / predicted
            history.append({
                "날짜": observations[index]["date"],
                "예측값": round(predicted, 2),
                "실제값": round(actual, 2),
                "변화율": round(change * 100, 1),
                "상태": status(change),
            })
        latest = history[-1]
        write_csv(HISTORY / f"{house_id}_electricity_history.csv", history, list(latest))
        summaries.append({
            "세대": f"{house_id}_electricity",
            "날짜": latest["날짜"],
            "예측값": latest["예측값"],
            "실제값": latest["실제값"],
            "차이": round(abs(latest["실제값"] - latest["예측값"]), 2),
            "변화율": latest["변화율"],
            "상태": latest["상태"],
        })
    write_csv(RESULTS / "today_summary.csv", summaries, list(summaries[0]))
    print(f"Wrote {len(summaries)} household results to {RESULTS.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
