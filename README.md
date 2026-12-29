# Mark Vincent Dinson

**AI Specialist / Software Developer — web systems and data engineering**

Tanza, Cavite, Philippines · [mvddinson04@gmail.com](mailto:mvddinson04@gmail.com)

[**Portfolio website**](https://iiinvo.github.io/) · [**Resume (PDF)**](Mark-Vincent-Dinson-Resume.pdf)

---

## About this repository

This is a **portfolio**, not a code dump.

The systems below run inside a semiconductor manufacturing company and are owned by my employer, so
their source code is not published here. What *is* here is the part that is mine to share: how each
system is designed, what problem it solves, which part I built, and the engineering decisions behind
it — plus **original sample code** I wrote for this repository to demonstrate the techniques I use in
production.

> If you are a hiring manager and want to go deeper on any system, ask me in an interview. I can draw
> the architecture and walk through the decisions in detail.

---

## What I do

I build internal web systems and the data pipelines underneath them. In practice that means three
things:

1. **Applications** — server-rendered PHP 8 on Oracle, directory sign-in, role-based access, approval
   workflows, reporting and document export.
2. **Data engineering** — scheduled ETL in Python that pulls reports from HTTP and SFTP sources,
   parses messy CSV and XLSX, validates, and loads Oracle safely and idempotently.
3. **Prediction** — cleaning and modelling equipment data so maintenance can be planned before a
   machine goes down.

I started as a data encoder, typing in records a system had failed to capture. That is why I build
pipelines that can prove what they loaded.

---

## Projects

All nine systems were built in-house at a **semiconductor manufacturing company** (January 2026 – January 2027), where I work as an AI Specialist. The company is named on my resume; the system descriptions here are kept vendor-neutral.

| Project | What it does | My role | Stack |
|---|---|---|---|
| [IFPS](projects/ifps.md) | Factory planning and profitability across two manufacturing sites | Module work + data engineering | PHP 8, Oracle, PL/SQL, LDAP |
| [EMS](projects/ems.md) | Predicts machine failure and maintenance needs | Data engineering + modelling | Python, SQL |
| [APMS](projects/apms.md) | Decides whether an employee meets a position's requirements | Data collection + engineering | PHP, Oracle |
| [DataProcess](projects/dataprocess.md) | Config-driven ETL from SAP and IFX into Oracle | Built end to end | Python 3.12, Oracle, SFTP |
| [LMS](projects/lms.md) | Internal learning platform with onboarding tracks | Main developer, team project | PHP 8.2, Oracle, vLLM |
| [Site Builder](projects/site-builder.md) | Self-service intranet site builder | Feature work | PHP 8.2, Oracle |
| [Survey System](projects/survey-system.md) | Survey and insight tracking with live results | Built end to end | PHP 8, Oracle, LDAP |
| [Service Price List](projects/service-price-list.md) | Price catalogue with two-level approval | Built end to end | PHP, Oracle |
| [SSC](projects/ssc.md) | Site status console for report submission and approval | Main developer, team project | PHP, Oracle |

Each page follows the same shape: **the problem → the design → the hard parts → what I would change**.

---

## Sample code

Production code is not publishable, so I wrote a small, self-contained version of the technique I am
most often asked about.

**[`examples/csv-loader`](examples/csv-loader/)** — a resilient CSV loader in pure Python that handles
the things that actually break real pipelines:

- UTF-8 BOM and delimiter auto-detection (`,` `;` tab `|`)
- blank rows before the header
- quoted fields containing newlines
- short rows padded so values stay under the right headers
- column-name normalisation and reserved-word renaming
- a whole-row fingerprint so an unchanged file is skipped instead of reloaded
- a transactional replace and a run log

No dependencies, no framework. Run it:

```bash
cd examples/csv-loader
python loader.py sample_data/products.csv products
python test_loader.py
```

---

## Portfolio website

The site is a static Next.js page with a Three.js model, in [`site/`](site/). A push to `main` publishes it
through GitHub Actions. To run it locally:

```bash
cd site
npm ci
npm run dev   # then open http://localhost:3000
```

---

## Technical skills

| Area | Tools |
|---|---|
| Languages | PHP 8, Python 3.12, SQL (Oracle PL/SQL), JavaScript, HTML, CSS |
| Databases | Oracle (OCI8, python-oracledb), PostgreSQL, MySQL, SQLite |
| Data engineering | ETL design, CSV/XLSX parsing and normalisation, validation, scheduled loads, reconciliation, audit logging |
| Data science | Feature engineering, failure and maintenance prediction, time-based validation |
| Web | Server-rendered PHP (no framework), Controllers/Services/Repositories, JSON APIs, vanilla JS |
| Integration | LDAP / Active Directory, SFTP and HTTP sources, Apache, Git |
| Output | Word and Excel generation without external libraries, chart rendering, OCR import |

---

## Education

**Cavite State University** — Indang, Cavite · 2018 – present

---

## Licence

Sample code under [MIT](LICENSE). Project documentation describes systems owned by my employer and is
published with care: it contains no source code, credentials, host names, schema names or customer data.
