"""Create deterministic, non-personal electricity-usage data for the portfolio demo."""
import csv
from datetime import date, timedelta
from pathlib import Path
import random

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "demo" / "electricity_usage.csv"
RNG = random.Random(20261017)


def main() -> None:
    dates = [date(2026, 1, 1) + timedelta(days=index) for index in range(90)]
    scenarios = {
        "demo_101": (18, "normal"),
        "demo_102": (23, "normal"),
        "demo_103": (16, "absence"),
        "demo_201": (28, "normal"),
        "demo_202": (20, "absence"),
        "demo_203": (25, "spike"),
    }
    rows = []
    for house_id, (baseline, scenario) in scenarios.items():
        weekly = [0.88, 0.92, 0.98, 1.02, 1.06, 1.15, 1.10]
        values = [baseline * weekly[index % 7] + RNG.gauss(0, 1.1) for index in range(len(dates))]
        if scenario == "absence":
            values[-3:] = [value * 0.42 for value in values[-3:]]
        elif scenario == "spike":
            values[-1] *= 1.65
        for observed_date, usage in zip(dates, values):
            rows.append({"date": observed_date.isoformat(), "house_id": house_id, "electricity_kwh": round(max(0.1, usage), 2)})
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=["date", "house_id", "electricity_kwh"], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"Created {OUTPUT.relative_to(ROOT)} ({len(rows)} rows)")


if __name__ == "__main__":
    main()
