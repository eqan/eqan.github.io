#!/usr/bin/env python3
"""Turn a Samsung Health data export into data/steps.json.

Phone: Samsung Health > Settings > Download personal data, then copy the folder
(or a zip of it) here and run:

    python3 scripts/update_steps.py /path/to/export

Only dates and daily totals (steps, distance in metres, calories) are written;
nothing else from the export.
"""
import csv
import io
import json
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "steps.json"
KEEP_DAYS = 90
# (file name fragment, step column), best source first
SOURCES = [("step_daily_trend", "count"), ("pedometer_day_summary", "step_count")]


def read_files(path, fragment):
    if path.is_dir():
        for f in sorted(path.rglob(f"*{fragment}*.csv")):
            yield f.read_text(encoding="utf-8-sig")
    elif zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as z:
            for name in sorted(z.namelist()):
                if fragment in name and name.endswith(".csv"):
                    yield z.read(name).decode("utf-8-sig")
    elif fragment in path.name:
        yield path.read_text(encoding="utf-8-sig")


def day_of(value):
    value = value.strip()
    if value.isdigit():  # epoch milliseconds, midnight UTC of the local day
        return datetime.fromtimestamp(int(value) / 1000, timezone.utc).date().isoformat()
    return datetime.strptime(value[:10], "%Y-%m-%d").date().isoformat()


def parse(text, step_column):
    lines = text.splitlines()
    # Line 1 of a Samsung export is table metadata, line 2 is the header.
    if lines and "day_time" not in lines[0]:
        lines = lines[1:]
    rows = list(csv.DictReader(io.StringIO("\n".join(lines))))
    if not rows:
        return {}

    def column(name):
        return next((k for k in rows[0] if k and k.split(".")[-1] == name), None)

    day, steps, source = column("day_time"), column(step_column), column("source_type")
    if not day or not steps:
        return {}
    extras = {"distance": column("distance"), "calories": column("calorie")}
    # source_type -2 is Samsung's "all devices combined" row.
    if source and any(r[source] == "-2" for r in rows):
        rows = [r for r in rows if r[source] == "-2"]
    days = {}
    for r in rows:
        if not r[day] or not r[steps]:
            continue
        key = day_of(r[day])
        count = int(float(r[steps]))
        # Several devices can report one day: keep the row with most steps, never the sum.
        if key in days and days[key]["steps"] >= count:
            continue
        days[key] = {"steps": count}
        for name, col in extras.items():
            if col and r[col]:
                days[key][name] = round(float(r[col]))
    return days


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    path = Path(sys.argv[1]).expanduser()
    if not path.exists():
        sys.exit(f"No such file or folder: {path}")

    days = {}
    for fragment, step_column in SOURCES:
        for text in read_files(path, fragment):
            days.update(parse(text, step_column))
        if days:
            break
    if not days:
        sys.exit("No daily step records found in that export; steps.json is unchanged.")

    merged = {d["date"]: {k: v for k, v in d.items() if k != "date"} for d in json.loads(OUT.read_text())["days"]} if OUT.exists() else {}
    merged.update(days)
    recent = sorted(merged.items())[-KEEP_DAYS:]
    OUT.write_text(json.dumps({
        "source": "Samsung Health",
        "updated": datetime.now(timezone.utc).date().isoformat(),
        "days": [{"date": d, **values} for d, values in recent],
    }, indent=1) + "\n")
    print(f"Wrote {len(recent)} days to {OUT} (latest {recent[-1][0]}: {recent[-1][1]})")


if __name__ == "__main__":
    main()
