"""A resilient CSV -> SQL loader, in the standard library only.

This is a small, self-contained version of a technique I use in production ETL:
parse report exports that are not clean CSV, decide whether anything actually
changed, and replace the target table inside one transaction.

What it handles
---------------
* UTF-8 BOM, and delimiter auto-detection across , ; tab |
* blank lines before the header row
* quoted fields containing newlines
* short rows (an export that drops leading blank columns *and* their commas)
* over-long rows, which cannot be aligned safely and are reported, not guessed
* column-name normalisation, including SQL reserved words
* a whole-row fingerprint, so an unchanged file is skipped instead of reloaded
* a run log: status, row counts, duration, error

Usage
-----
    python loader.py sample_data/products.csv products
    python loader.py sample_data/products.csv products --db warehouse.db
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import re
import sqlite3
import sys
import time
from dataclasses import dataclass, field

DELIMITERS = [",", ";", "\t", "|"]
RESERVED = {"COMMENT": "REMARKS", "ORDER": "ORDER_NO", "GROUP": "GROUP_NAME"}
IDENTIFIER = re.compile(r"^[A-Z][A-Z0-9_]*$")
FIELD_SEPARATOR = "\x01"  # cannot appear in a CSV value, so it is safe to join on


# --------------------------------------------------------------------------- parsing

def sniff_delimiter(sample: str) -> str:
    """Pick the delimiter that splits the sample into the most consistent columns.

    csv.Sniffer raises on awkward files and guesses badly on single-column data.
    This scores each candidate instead: split the first few non-empty lines, take
    the most common field count, and prefer the delimiter where most lines agree.
    Perfect agreement is deliberately NOT required - ragged rows are exactly the
    files this loader exists for, and demanding consistency would reject them.
    """
    lines = [ln for ln in sample.splitlines() if ln.strip()][:10]
    if not lines:
        return ","
    best, best_score = ",", (0.0, 0)
    for delimiter in DELIMITERS:
        counts = [len(next(csv.reader([ln], delimiter=delimiter))) for ln in lines]
        mode = max(set(counts), key=counts.count)
        if mode < 2:                              # this delimiter does not split the file
            continue
        agreement = counts.count(mode) / len(counts)
        score = (agreement, mode)
        if score > best_score:
            best, best_score = delimiter, score
    return best


def normalise(name: str, taken: set[str]) -> str:
    """Make a source column name safe and predictable as a SQL identifier."""
    clean = re.sub(r"[^0-9A-Za-z]+", "_", name).strip("_").upper()
    clean = re.sub(r"_+", "_", clean) or "COLUMN"
    if clean[0].isdigit():
        clean = "C_" + clean
    clean = RESERVED.get(clean, clean)
    if clean in taken:
        raise ValueError(f"duplicate column after normalisation: {clean!r} (from {name!r})")
    if not IDENTIFIER.match(clean):
        raise ValueError(f"unsafe column name: {clean!r}")
    return clean


@dataclass
class ParseResult:
    columns: list[str]
    rows: list[dict[str, str | None]]
    skipped_long: int = 0
    skipped_blank: int = 0
    padded: int = 0
    warnings: list[str] = field(default_factory=list)


def parse_csv(raw: bytes) -> ParseResult:
    text = raw.decode("utf-8-sig")            # utf-8-sig strips the BOM if present
    delimiter = sniff_delimiter(text[:8192])
    reader = csv.reader(io.StringIO(text, newline=""), delimiter=delimiter)

    header: list[str] | None = None
    result = ParseResult(columns=[], rows=[])

    for record in reader:
        if header is None:
            if not any(cell.strip() for cell in record):
                continue                       # blank line before the header
            taken: set[str] = set()
            header = []
            for cell in record:
                name = normalise(cell, taken)
                taken.add(name)
                header.append(name)
            result.columns = header
            continue

        if not any(cell.strip() for cell in record):
            result.skipped_blank += 1
            continue

        if len(record) > len(header):
            # Too many fields: there is no safe way to decide which column each
            # value belongs to, so the row is reported rather than guessed at.
            result.skipped_long += 1
            result.warnings.append(f"row has {len(record)} fields, expected {len(header)}: {record!r}")
            continue

        if len(record) < len(header):
            # The export drops leading blank columns together with their commas.
            # Padding on the LEFT keeps the remaining values under the right headers.
            result.padded += 1
            record = [""] * (len(header) - len(record)) + record

        row = {}
        for name, value in zip(header, record):
            value = value.strip()
            row[name] = value or None
        result.rows.append(row)

    if header is None:
        raise ValueError("no header row found")
    return result


# ----------------------------------------------------------------------- fingerprint

def fingerprint(rows: list[dict[str, str | None]], columns: list[str]) -> int:
    """Order-independent fingerprint of a whole result set.

    Each row is hashed, the first 8 hex digits are read as an integer, and the
    integers are summed. A SUM is order-independent and still counts duplicate
    rows correctly - XOR would cancel them out.
    """
    total = 0
    for row in rows:
        joined = FIELD_SEPARATOR.join(row.get(c) or "" for c in columns)
        digest = hashlib.md5(joined.encode("utf-8")).hexdigest()
        total += int(digest[:8], 16)
    return total


def table_fingerprint(conn: sqlite3.Connection, table: str, columns: list[str]) -> int:
    rows = conn.execute(f"SELECT {', '.join(columns)} FROM {table}").fetchall()
    as_dicts = [dict(zip(columns, r)) for r in rows]
    return fingerprint(as_dicts, columns)


# ---------------------------------------------------------------------------- loading

def ensure_table(conn: sqlite3.Connection, table: str, columns: list[str]) -> bool:
    """Create the table if it is missing. Returns True when it already existed."""
    if not IDENTIFIER.match(table.upper()):
        raise ValueError(f"unsafe table name: {table!r}")
    existing = conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND upper(name)=?", (table.upper(),)
    ).fetchone()
    if existing:
        return True
    cols = ", ".join(f"{c} TEXT" for c in columns)
    conn.execute(f"CREATE TABLE {table} ({cols}, LOADED_AT TEXT DEFAULT CURRENT_TIMESTAMP)")
    return False


def load(path: str, table: str, db: str = "warehouse.db", always_load: bool = False) -> dict:
    started = time.time()
    run = {"file": path, "table": table, "status": "FAIL", "source_rows": 0,
           "before": 0, "after": 0, "error": None}
    conn = sqlite3.connect(db)
    try:
        with open(path, "rb") as handle:
            raw = handle.read()
        if not raw.strip():
            raise ValueError("source file is empty")

        parsed = parse_csv(raw)
        run["source_rows"] = len(parsed.rows)
        for warning in parsed.warnings:
            print(f"  warning: {warning}", file=sys.stderr)
        if not parsed.rows:
            run["status"] = "SKIP"
            run["error"] = "no data rows"
            return run

        existed = ensure_table(conn, table, parsed.columns)
        before = conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
        run["before"] = before

        # Decide: same row count AND same fingerprint means nothing changed.
        if existed and not always_load and before == len(parsed.rows):
            try:
                same = table_fingerprint(conn, table, parsed.columns) == fingerprint(parsed.rows, parsed.columns)
            except sqlite3.Error as exc:        # fail safe: load rather than skip
                print(f"  warning: fingerprint check failed ({exc}); loading anyway", file=sys.stderr)
                same = False
            if same:
                run["status"] = "SKIP"
                run["after"] = before
                return run

        # Replace inside one transaction: readers see the old data until commit.
        placeholders = ", ".join("?" for _ in parsed.columns)
        statement = f"INSERT INTO {table} ({', '.join(parsed.columns)}) VALUES ({placeholders})"
        values = [tuple(row.get(c) for c in parsed.columns) for row in parsed.rows]
        with conn:                               # commits on success, rolls back on error
            conn.execute(f"DELETE FROM {table}")
            conn.executemany(statement, values)

        run["after"] = conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
        run["status"] = "LOAD"
        return run
    except Exception as exc:                     # noqa: BLE001 - recorded, then re-raised by the caller
        run["error"] = f"{type(exc).__name__}: {exc}"
        return run
    finally:
        run["seconds"] = round(time.time() - started, 3)
        record_run(conn, run)
        conn.close()


def record_run(conn: sqlite3.Connection, run: dict) -> None:
    conn.execute(
        "CREATE TABLE IF NOT EXISTS load_runs ("
        " id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT DEFAULT CURRENT_TIMESTAMP,"
        " file TEXT, table_name TEXT, status TEXT, source_rows INTEGER,"
        " before_count INTEGER, after_count INTEGER, seconds REAL, error TEXT)"
    )
    conn.execute(
        "INSERT INTO load_runs (file, table_name, status, source_rows, before_count,"
        " after_count, seconds, error) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (run["file"], run["table"], run["status"], run["source_rows"], run["before"],
         run["after"], run.get("seconds"), run["error"]),
    )
    conn.commit()


def main() -> int:
    parser = argparse.ArgumentParser(description="Load a CSV export into a SQL table.")
    parser.add_argument("csv_path")
    parser.add_argument("table")
    parser.add_argument("--db", default="warehouse.db")
    parser.add_argument("--always-load", action="store_true",
                        help="skip the change check and reload regardless")
    args = parser.parse_args()

    run = load(args.csv_path, args.table, args.db, args.always_load)
    print(f"{run['status']}: {run['table']} "
          f"source={run['source_rows']} before={run['before']} after={run['after']} "
          f"in {run.get('seconds')}s")
    if run["error"] and run["status"] == "FAIL":
        print(f"error: {run['error']}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
