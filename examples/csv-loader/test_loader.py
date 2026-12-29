"""Checks for loader.py. Plain asserts, no framework.

    python test_loader.py
"""

import os
import sqlite3
import tempfile

from loader import fingerprint, load, normalise, parse_csv, sniff_delimiter


def test_delimiter_detection():
    assert sniff_delimiter("a,b,c\n1,2,3") == ","
    assert sniff_delimiter("a;b;c\n1;2;3") == ";"
    assert sniff_delimiter("a\tb\tc\n1\t2\t3") == "\t"
    assert sniff_delimiter("a|b|c\n1|2|3") == "|"


def test_bom_and_blank_lines_before_header():
    raw = "\ufeff\n\nCODE,NAME\nA1,Widget\n".encode("utf-8")
    parsed = parse_csv(raw)
    assert parsed.columns == ["CODE", "NAME"]
    assert parsed.rows == [{"CODE": "A1", "NAME": "Widget"}]


def test_quoted_newline_is_one_field():
    raw = b'CODE,NOTE\nA1,"line one\nline two"\n'
    parsed = parse_csv(raw)
    assert len(parsed.rows) == 1
    assert parsed.rows[0]["NOTE"] == "line one\nline two"


def test_short_row_is_padded_on_the_left():
    # The export dropped the two leading columns AND their commas, so the two
    # values that remain belong to the LAST two headers, not the first two.
    raw = b"SITE,LINE,CODE,QTY\n,,A1,5\nA1,5\n"
    parsed = parse_csv(raw)
    assert parsed.padded == 1
    assert parsed.rows[0] == parsed.rows[1], "a padded row must match the explicit one"
    assert parsed.rows[1]["CODE"] == "A1" and parsed.rows[1]["QTY"] == "5"


def test_over_long_row_is_skipped_not_guessed():
    raw = b"CODE,QTY\nA1,5\nA2,5,extra\n"
    parsed = parse_csv(raw)
    assert parsed.skipped_long == 1
    assert len(parsed.rows) == 1
    assert parsed.warnings


def test_blank_values_become_null():
    parsed = parse_csv(b"CODE,QTY\nA1,\n")
    assert parsed.rows[0]["QTY"] is None


def test_column_normalisation():
    taken = set()
    assert normalise("Unit Price (PHP)", taken) == "UNIT_PRICE_PHP"
    assert normalise("comment", taken) == "REMARKS"       # reserved word renamed
    assert normalise("2024 Total", taken) == "C_2024_TOTAL"
    taken.add("CODE")
    try:
        normalise("code", taken)
    except ValueError:
        pass
    else:
        raise AssertionError("duplicate column should raise")


def test_fingerprint_is_order_independent_and_counts_duplicates():
    cols = ["A", "B"]
    one = [{"A": "1", "B": "x"}, {"A": "2", "B": "y"}]
    reordered = list(reversed(one))
    assert fingerprint(one, cols) == fingerprint(reordered, cols)

    duplicated = [{"A": "1", "B": "x"}, {"A": "1", "B": "x"}]
    assert fingerprint(duplicated, cols) != fingerprint([{"A": "1", "B": "x"}], cols)


def test_load_then_skip_then_reload():
    tmp = tempfile.mkdtemp()
    db = os.path.join(tmp, "test.db")
    csv_path = os.path.join(tmp, "data.csv")

    with open(csv_path, "w", encoding="utf-8") as handle:
        handle.write("CODE,QTY\nA1,5\nA2,7\n")

    first = load(csv_path, "stock", db)
    assert first["status"] == "LOAD" and first["after"] == 2, first

    second = load(csv_path, "stock", db)
    assert second["status"] == "SKIP", second            # nothing changed

    # Same row count, different value: the row-count check passes, so only the
    # fingerprint can catch this. It is the case a naive loader gets wrong.
    with open(csv_path, "w", encoding="utf-8") as handle:
        handle.write("CODE,QTY\nA1,5\nA2,99\n")
    third = load(csv_path, "stock", db)
    assert third["status"] == "LOAD", third

    conn = sqlite3.connect(db)
    assert conn.execute("SELECT QTY FROM stock WHERE CODE='A2'").fetchone()[0] == "99"
    assert conn.execute("SELECT COUNT(*) FROM load_runs").fetchone()[0] == 3
    conn.close()


def test_failure_is_recorded_and_table_untouched():
    tmp = tempfile.mkdtemp()
    db = os.path.join(tmp, "test.db")
    run = load(os.path.join(tmp, "missing.csv"), "stock", db)
    assert run["status"] == "FAIL" and "FileNotFoundError" in run["error"]

    conn = sqlite3.connect(db)
    assert conn.execute("SELECT status FROM load_runs").fetchone()[0] == "FAIL"
    conn.close()


if __name__ == "__main__":
    tests = [value for name, value in sorted(globals().items()) if name.startswith("test_")]
    for test in tests:
        test()
        print(f"ok  {test.__name__}")
    print(f"\n{len(tests)} passed")
