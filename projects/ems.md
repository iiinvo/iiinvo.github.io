# EMS — Equipment Management System (predictive maintenance)

**Role:** data engineering and modelling · Python, SQL

## The problem

Production equipment failed without warning. Maintenance was reactive, so a machine going down took
the line with it. The goal: predict failures and required servicing far enough ahead that maintenance
can be scheduled instead of suffered.

## Framing

The useful version of "AI for machines" is a precise question:

> For a given machine at time *t*, will a failure or required maintenance event occur within the next
> *N* days?

That makes it binary classification with a time horizon. *N* is a business decision — long enough for
maintenance to act, short enough to be worth acting on.

```mermaid
flowchart LR
  L[Machine logs] --> C[Clean]
  M[Maintenance records] --> C
  C --> F[Features]
  F --> Y[Label: event within N days]
  Y --> SP[Split by time]
  SP --> TR[Train]
  TR --> EV[Evaluate: precision / recall]
  EV --> TH[Threshold from cost]
  TH --> AL[Alerts] --> PLAN[Maintenance plan]
  PLAN --> MON[Monitor drift]
```

## Most of the work is the data

Equipment logs arrive with duplicate events, missing or out-of-order timestamps, machines renamed or
re-identified between systems, inconsistent units, and long gaps when a machine was idle or the logger
was down. Maintenance records live apart from sensor records and have to be joined on imperfect keys.
None of the modelling matters until this is trustworthy.

**Feature families:** usage (running hours, cycles since service), recency (time since last
maintenance, time since last alarm), rolling aggregates (alarm and error counts, sensor mean, max and
slope over 1, 7 and 30 days), condition (temperature, vibration, current), and identity (machine type,
line, part age).

## Two things that decide whether it is real

**No leakage.** Never build a feature from data recorded after *t*, and split train and test **by
time**, never randomly. A random split lets the model see the future and produces a score that
collapses in production.

**No accuracy.** Failures are rare, so predicting "no failure" is accurate and useless. The honest
metrics are precision and recall, and the threshold comes from the cost on each side: a missed failure
costs line downtime; a false alarm costs a technician's time.

## My contribution

Parsing and cleaning the raw equipment data, the pipeline that produces modelling-ready tables, and
the feature and modelling work on top. Deployment into the maintenance workflow was a team effort.

## What I would change

Add automated drift monitoring on the inputs and a scheduled retrain, and track whether alerts were
acted on. A model nobody acts on has no value, whatever it scores offline.
