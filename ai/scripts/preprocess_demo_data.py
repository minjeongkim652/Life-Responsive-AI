"""Validate and repair raw demo readings without erasing genuine anomalies."""
import csv
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "demo" / "electricity_usage_raw.csv"
CLEAN = ROOT / "data" / "demo" / "electricity_usage.csv"
REPORT = ROOT / "data" / "demo" / "preprocessing_report.csv"
LOOKBACK = 7


def recent_median(values: list[float]) -> float:
    ordered = sorted(values[-LOOKBACK:])
    midpoint = len(ordered) // 2
    return ordered[midpoint] if len(ordered) % 2 else (ordered[midpoint - 1] + ordered[midpoint]) / 2


def main() -> None:
    if not RAW.exists():
        raise SystemExit("Raw demo data is missing. Run generate_demo_data.py first.")

    households = defaultdict(list)
    with RAW.open(encoding="utf-8") as file:
        for row in csv.DictReader(file):
            households[row["house_id"]].append(row)

    cleaned, report = [], []
    for house_id, readings in sorted(households.items()):
        valid_history = []
        repaired = 0
        for row in sorted(readings, key=lambda item: item["date"]):
            raw_value = row["electricity_kwh"].strip()
            issue = row["quality_issue"]
            if raw_value and float(raw_value) > 0:
                value = float(raw_value)
                quality_status = "valid"
            else:
                if not valid_history:
                    raise SystemExit(f"{house_id} has no prior reading to repair {row['date']}.")
                value = recent_median(valid_history)
                quality_status = f"imputed_{issue or 'invalid'}"
                repaired += 1
            valid_history.append(value)
            cleaned.append({
                "date": row["date"],
                "house_id": house_id,
                "electricity_kwh": round(value, 2),
                "scenario": row["scenario"],
                "data_quality": quality_status,
            })
        report.append({"house_id": house_id, "records": len(readings), "repaired_records": repaired})

    for path, rows, fields in (
        (CLEAN, cleaned, ["date", "house_id", "electricity_kwh", "scenario", "data_quality"]),
        (REPORT, report, ["house_id", "records", "repaired_records"]),
    ):
        with path.open("w", newline="", encoding="utf-8") as file:
            writer = csv.DictWriter(file, fieldnames=fields, lineterminator="\n")
            writer.writeheader()
            writer.writerows(rows)
    print(f"Cleaned {len(cleaned)} readings; repaired {sum(int(row['repaired_records']) for row in report)} quality issues.")


if __name__ == "__main__":
    main()
