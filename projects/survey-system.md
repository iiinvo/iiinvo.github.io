# Survey and Insight Tracking System

**Role:** built end to end · PHP 8, Oracle (OCI8), LDAP

## The problem

Surveys were run in whatever tool was to hand, results came back as spreadsheets, and analysis meant
someone counting rows. Anything sent outside the company was also a data-privacy question nobody
wanted to answer.

## What the system does

A creator signs in with their network account, builds a survey, and gets a six-character code to hand
out. Respondents open the take page, enter the code and answer — **no account needed**. If a
respondent *is* signed in, their answers are tied to their employee record so they can find them
again later. The creator watches results arrive as bar, pie and line charts with rating averages and
the raw answers, visible only to them.

Also in it: customer-satisfaction campaigns with scorecards and follow-up actions, templates, barcode
check-in, and kiosk screens.

```mermaid
flowchart LR
  CR[Creator] -->|directory sign-in| BL[Builder]
  BL --> SV[(Survey + 6-char code)]
  RE[Respondent] -->|code, no account| TK[Take page]
  TK --> AN[(Answers)]
  AN --> DB[Live dashboard: charts, averages]
  AN --> EX[Word / Excel export]
  IMP[.docx / .xlsx / image upload] --> BL
```

## Engineering worth describing

**Two audiences, one design.** Anonymous access by code, identified access when signed in — without
two separate flows to maintain.

**Office documents written by hand.** A `.docx` and an `.xlsx` are ZIP archives of XML. With no
package manager available on the server, the exporter writes the XML parts and zips them with the
standard zip extension; charts inside the Word export are rendered as images server-side, and long
labels are truncated with multibyte-safe string handling. The importer reads `.docx` and `.xlsx` the
same way through the DOM extension.

**Questions lifted off a picture.** If someone uploads an image instead of a document, the import runs
OCR and turns the recognised text into draft questions.

**Deliberate extension choices.** Oracle access goes through the `oci8` extension rather than
`pdo_oci`, because `oci8` is the one actually available on the servers this had to run on. Every other
extension used is one that ships enabled by default. Writing it this way meant no dependency I could
not guarantee at deployment.

## What I would change

Anonymous respondents are limited by the code alone. A per-respondent token would stop one person
submitting repeatedly without forcing them to sign in.
