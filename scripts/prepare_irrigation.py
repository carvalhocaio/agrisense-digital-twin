#!/usr/bin/env python3
"""
Download Rocketseat's official irrigation linear-regression dataset
(dados_de_irrigacao.csv, 299 rows), compute summary statistics, and
export clean JSON for AgriSense Digital Twin.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import urllib.request
from pathlib import Path

CSV_URL = "https://raw.githubusercontent.com/rocketseat-education/ia-para-produtos-desafio-regressao-linear/main/dados_de_irrigacao.csv"

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache"
DATA_DIR = ROOT / "src" / "data"


def load_csv_text() -> str:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cached = CACHE_DIR / "dados_de_irrigacao.csv"
    if cached.exists():
        return cached.read_text(encoding="utf-8")

    print(f"Downloading {CSV_URL} ...")
    req = urllib.request.Request(CSV_URL, headers={"User-Agent": "agrisense-digital-twin/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        text = resp.read().decode("utf-8")
    cached.write_text(text, encoding="utf-8")
    return text


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Verify exported dataset JSON")
    args = parser.parse_args()

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "irrigationDataset.json"

    if args.check:
        data = json.loads(out_path.read_text(encoding="utf-8"))
        assert len(data["rows"]) == 299, f"Expected 299 rows, got {len(data['rows'])}"
        print(f"Check OK: {len(data['rows'])} irrigation records from Rocketseat dataset.")
        return

    raw = load_csv_text()
    reader = csv.DictReader(io.StringIO(raw))
    rows = []
    for r in reader:
        hours = float(r["Horas de Irrigação"])
        area = float(r["Área Irrigada"])
        area_per_angle = float(r["Área Irrigada por Ângulo"])
        rows.append(
            {
                "hours": round(hours, 4),
                "area": round(area, 4),
                "areaPerAngle": round(area_per_angle, 4),
            }
        )

    payload = {
        "source": "rocketseat-education/ia-para-produtos-desafio-regressao-linear",
        "file": "dados_de_irrigacao.csv",
        "count": len(rows),
        "rows": rows,
    }
    out_path.write_text(json.dumps(payload, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({len(rows)} rows, {out_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
