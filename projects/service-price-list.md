# Service Price List

**Role:** built end to end · PHP, Oracle (OCI8), LDAP

## The problem

Service and bundle prices were edited directly, by whoever had access. There was no record of who
changed what, and no step between a typo and a price the business quotes.

## What the system does

A catalogue of services and bundles with a **two-level approval workflow**:

- a super admin's change is applied and approved at once
- an admin's change is stored as **pending** and only takes effect when a super admin approves it
- **every** change is written to a change log: who, when, which record, old value, new value

```mermaid
flowchart LR
  A[Admin edits] --> P{Role}
  P -- super admin --> AP[Applied + approved]
  P -- admin --> PEND[(Pending)]
  PEND --> REV[Super admin reviews on log page]
  REV -- approve --> AP
  REV -- reject --> X[Rejected, recorded]
  AP --> LOG[(Change log)]
  X --> LOG
```

## Engineering worth describing

**A whitelist, not validation.** The page and its JSON API accept a list name, not a table name. The
editable tables and their columns are fixed in code; anything not on the list does not exist as far as
the API is concerned. Validation can be wrong — a whitelist cannot.

**Bind variables for every value**, and identifiers never taken from the request.

**Configuration from the environment.** Settings come from the hosting platform's app settings or a
git-ignored environment file, never from code, so the same build runs in development and production.

**The log is the feature.** For data that is money, being able to reconstruct who changed a price and
what it was before matters more than the editing screen.

## What I would change

Approvals are reviewed on a page someone has to visit. A notification on each pending change would
shorten the gap between an edit and its review.
