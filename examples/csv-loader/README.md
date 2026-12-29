# Resilient CSV loader

A small, dependency-free version of the loading technique I use in production ETL. It targets SQLite
so it runs anywhere; the production version targets Oracle, and the logic is the same.

## Run it

```bash
python loader.py sample_data/products.csv products
python loader.py sample_data/products.csv products      # second run: SKIP, nothing changed
python test_loader.py                                   # 10 checks, no framework
```

## What the sample file exercises

`sample_data/products.csv` is deliberately awkward. It contains a column named `Comment` (reserved in
Oracle, renamed to `REMARKS`), a column name with spaces and brackets, a quoted value containing a
comma, a value spanning two lines, a short row, and empty values.

## The parts worth reading

| Function | Why it exists |
|---|---|
| `sniff_delimiter` | Report exports arrive with commas, semicolons, tabs or pipes. Scores candidates by agreement rather than demanding consistency, because ragged rows are the point. |
| `parse_csv` | BOM, blank lines before the header, quoted newlines, **left**-padding short rows, refusing to guess at over-long rows. |
| `normalise` | Source headers are not SQL identifiers. Reserved words are renamed; duplicates after normalisation are a hard error, not a silent overwrite. |
| `fingerprint` | Decides whether anything actually changed. A **sum** of per-row hashes is order-independent and still counts duplicates correctly — XOR would cancel them. |
| `load` | Replaces the table inside one transaction, so readers see the old data until commit, and records every run. |

## Why left-padding

When an export drops leading blank columns **and their separators**, a short row's remaining values
belong to the *last* headers, not the first. Padding on the right puts every value under the wrong
column — and nothing crashes, so it is found weeks later in a report. `test_short_row_is_padded_on_the_left`
pins this behaviour down.

## What it is not

Not a framework, not a replacement for a real ETL tool, and not the production code. It demonstrates
decisions, not scale: parallel loads, typed columns, staging tables and retry policy are described in
[the project page](../../projects/dataprocess.md).
