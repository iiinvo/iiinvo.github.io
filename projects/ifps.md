# IFPS — Integrated Factory Planning and Profitability System

**Role:** module development and data engineering · **Team project** · PHP 8, Oracle, PL/SQL, LDAP

## The problem

Factory planning for two manufacturing sites and two production lines lived in spreadsheets, Power BI
mockups and separate reports. Forecast volume, plan of record, capacity, headcount, tool requirement,
materials and revenue were each maintained somewhere different, so nobody could say which number was
the real one.

## What the system does

- Builds the **monthly forecast** from planners' raw forecast files: allocates capacity, applies
  material constraints and planner commits, and prices revenue.
- Builds the **weekly plan of record** from customers' requested quantities, which planners then commit
  per site.
- Compares **plan against actual** — volume, loading, material consumption and revenue — against
  factory and ERP actuals.
- Derives **requirements**: headcount, testers, handlers, kits and other tooling.
- Keeps **history**: weekly and monthly snapshots so forecast accuracy can be measured later.

## Design

```mermaid
flowchart LR
  P[Planner files] --> UP[Upload: preview then apply]
  UP --> RAW[(Raw tables)]
  RAW --> GEN[Generate forecast - PL/SQL]
  CAL[Planning calendar] --> GEN
  GEN --> RUN[(Forecast run)]
  SRC[ERP / MES / Finance] --> MV[(Scheduled summaries)]
  RUN --> CALC[Capacity, headcount, tools, revenue]
  MV --> CALC
  CALC --> UI[Web pages]
  UI -->|planner commits| RUN
  RUN --> SNAP[Snapshots] --> HIST[(History)]
```

Four decisions are worth calling out:

**Runs, not overwrites.** Every forecast generation creates a new run with a status — live, previous,
retired, replay. Nothing is overwritten, so a rollback is a status change rather than a rebuild, and
accuracy can be measured against what was actually forecast at the time.

**Heavy work lives in the database.** Forecast build, plan-of-record merge, capacity allocation and
snapshots are PL/SQL packages. A run is one transaction next to the data instead of millions of rows
crossing the network to be looped over in PHP.

**One code path for web and API.** Controllers handle authentication, access checks, audit logging and
rendering; services hold every query and return plain arrays. The external API calls the same services,
so query logic exists once.

**Fail closed.** A generation run is guarded by row-count checks, a snapshot-date check, an explicit
confirmation and a run lock. A failed run leaves the previous forecast live.

## The hard part

Material supply constrains what can be committed. Uncovered units are pushed forward up to five
months, and units that no month can cover are decommitted — but a planner's manual edit has to win
over the automatic decision. It is a business rule, a data rule and a UI rule at once, and getting it
wrong means committing volume the factory cannot build.

## My contribution

Data engineering for the planning inputs and module work on the application. The platform has other
contributors; I am naming my part rather than the whole.

## What I would change

Generation takes seven to ten minutes and is single-threaded by design. With more time I would split
the build into resumable stages so a failure in the last step does not cost the whole run.
