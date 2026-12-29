# APMS — Performance Management System

**Role:** data collection and engineering · **Team project** · PHP, Oracle

## The problem

Deciding whether an employee meets the requirements of a position they are applying for — or being
promoted into — depended on scores scattered across systems, defined differently each cycle, and
assembled by hand.

## What the system does

- **KPI frameworks at three levels**: company critical success factors, department, and individual,
  each with target assignment and approval windows
- **Job description library** with import, revision history and approval
- **Annual performance review**
- **Nine-box grid** for high-potential identification
- Dashboards and mail notifications on each approval step

```mermaid
flowchart TB
  SRC[Source systems] --> ID[Resolve employee identity]
  ID --> MAP[Map KPI definitions to the cycle version]
  MAP --> SC[Scores per employee and period]
  SC --> APP[Approval windows]
  APP --> EV[Position evaluation]
  EV --> GRID[Nine-box grid and review]
  SC --> AUD[(Audit trail)]
  APP --> AUD
```

## Why the data is the hard part

**The same person exists more than once.** Different systems identify employees differently, so the
first job is resolving one key — deterministically, keeping both source identifiers, and reporting
conflicts instead of merging silently.

**Definitions move.** A KPI defined one way this cycle was defined another way last cycle, so scores
are tied to the *version* of the definition that produced them. Comparing across versions becomes an
explicit reporting decision rather than an accident.

**Closed periods must stay closed.** Targets are approved inside windows. A late approval must not
silently change a period that is already finished.

**Every number must be traceable.** The output affects someone's promotion. If a result cannot be
followed back to its source rows and approvals, the system is not finished.

## My contribution

Collecting the source data across systems and engineering it into one comparable shape per employee
and position: identity resolution, period alignment, definition mapping and score normalisation.

## What I would change

Formal data contracts with each source system, so a renamed field upstream fails loudly at load time
instead of quietly producing a wrong score.
