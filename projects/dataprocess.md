# DataProcess — config-driven ETL into Oracle

**Role:** built end to end · Python 3.12, Oracle (`python-oracledb` thin mode), SFTP, SQLite

## The problem

Reports produced by SAP and a factory execution system were published as files on an internal report
server and an SFTP share. Downstream systems needed them in Oracle, on time, every day — and every new
report meant another hand-written script.

## The design decision that mattered

**A pipeline is configuration, not code.** Each feed is a JSON object: source, destination, schedule,
options. Adding a feed is an entry in a config file; only a genuinely new file format requires code.

```mermaid
flowchart LR
  A[HTTP report server] --> E[etl.py]
  B[SFTP share] --> E
  E --> P[parse: CSV / XLSX]
  P --> N[normalise columns]
  N --> D{changed?}
  D -- no --> S[SKIP]
  D -- yes --> L[DELETE + batch INSERT<br/>one transaction]
  L --> O[(Oracle table)]
  E --> R[(run log: status, counts, duration)]
```

## Parsing: where real pipelines break

Report exports are not clean CSV. The loader handles:

- **UTF-8 BOM** and **delimiter auto-detection** across comma, semicolon, tab and pipe
- **blank lines before the header**
- **quoted fields containing newlines**, reassembled rather than split
- **short rows**: the SAP export drops leading blank columns *together with their commas*, so rows are
  left-padded to keep the remaining values under the right headers
- **over-long rows**, which cannot be aligned safely, skipped with a warning that prints the row
- **column normalisation**: non-alphanumeric characters to underscores, upper-cased, and the Oracle
  reserved word `COMMENT` renamed; duplicates after normalisation are a hard error

That third item is the one I am proudest of finding. It corrupts data silently — nothing crashes, the
values simply land under the wrong headers.

## Not reloading when nothing changed

When the file row count matches the table row count, the run checks in order:

1. an `always_load` flag, which forces a load
2. a reconciliation column: `SUM(column)` in the file against the table
3. a **whole-row fingerprint** — each row's values joined and hashed, the first 8 hex digits taken as
   an integer, summed over all rows, and compared with the same computation in SQL

A **sum** of hashes is order-independent and still counts duplicate rows correctly; XOR would cancel
them. If the database-side query fails, the run logs a warning and loads anyway — fail safe, not fail
silent.

A runnable version of this technique is in [`examples/csv-loader`](../examples/csv-loader/).

## Operations

- Three retries sixty seconds apart, to cover a source file still being written
- One lock file per pipeline, so a slow feed never blocks another
- A per-run timeout, and distinct exit codes for configuration, HTTP and database failures
- A run log for every execution: status, source and table row counts, duration, error
- Optional per-table history copy before each replace, purged on a retention window
- Run history archived to monthly compressed Parquet files

## Scale

Three production pipelines, running hourly to twice daily, over tables of roughly 5,600, 13,200 and
26,000 rows — the largest with 122 columns.

## What I would change

Every column is created as a wide text column, which makes the loader source-agnostic but pushes
casting to consumers. With a stable schema per feed I would type the columns and load through a
staging table, so validation happens before the swap rather than after it.
