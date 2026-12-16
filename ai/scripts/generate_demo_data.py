"""Create deterministic, non-personal raw electricity data for the portfolio demo.

The file intentionally includes realistic operational problems.  `scenario` is
only ground truth for evaluation; the detector must use electricity usage alone.
"""
import csv
from datetime import date, timedelta
from pathlib import Path
import random

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "demo" / "electricity_usage_raw.csv"
RNG = random.Random(20261017)


def main() -> None:
    dates = [date(2026, 1, 1) + timedelta(days=index) for index in range(180)]
    scenarios = {
        "demo_101": (18, "normal"),
        "demo_102": (23, "normal"),
        "demo_103": (16, "absence"),
        "demo_201": (28, "normal"),
        "demo_202": (20, "absence"),
        "demo_203": (25, "spike"),
        "demo_301": (19, "missing_reading"),
        "demo_302": (22, "meter_fault"),
    }
    weekly = [0.88, 0.92, 0.98, 1.02, 1.06, 1.15, 1.10]
    rows = []
    for house_id, (baseline, scenario) in scenarios.items():
        values = [baseline * weekly[index % 7] + RNG.gauss(0, 1.1) for index in range(len(dates))]
        quality_issue = ["valid"] * len(dates)
        if scenario == "absence":
            values[-3:] = [value * 0.42 for value in values[-3:]]
        elif scenario == "spike":
            values[-1] *= 1.65
        elif scenario == "missing_reading":
            values[-2] = None
            quality_issue[-2] = "missing"
        elif scenario == "meter_fault":
            values[-2] = 0
            quality_issue[-2] = "zero_reading"

        for observed_date, usage, issue in zip(dates, values, quality_issue):
            rows.append({
                "date": observed_date.isoformat(),
                "house_id": house_id,
                "electricity_kwh": "" if usage is None else round(max(0, usage), 2),
                "scenario": scenario,
                "quality_issue": issue,
            })

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=["date", "house_id", "electricity_kwh", "scenario", "quality_issue"], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"Created {OUTPUT.relative_to(ROOT)} ({len(rows)} rows, {len(scenarios)} households)")


if __name__ == "__main__":
    main()
