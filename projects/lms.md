# LMS — Learning Management System

**Role:** feature development · **Team project** · PHP 8.2, Oracle (OCI8), vanilla JS, self-hosted LLM

## The problem

Training material, onboarding plans and completion records lived in files and spreadsheets. New hires
had no single place to find what they were supposed to learn, and managers had no way to assign or
track it.

## What the system does

Employees sign in with their network account, then browse and take **modules**, follow **tracks** with
a 30/60/90-day onboarding plan per job role, take quizzes, and earn certificates and points.
Instructors build modules in a visual builder or import them from PowerPoint and SCORM packages.
Managers assign training to their direct reports.

```mermaid
flowchart LR
  B[Browser] --> FC[Front controller]
  FC --> G[Route table: access level + methods]
  G --> A[Auth: directory sign-in / SSO]
  A --> RL[Rate limit] --> CS[CSRF] --> C[Controller]
  C --> S[Services] --> M[Models] --> DB[(Oracle)]
  C --> V[Views]
  S --> W[Detached worker: slide conversion]
  S --> AI[Self-hosted LLM API]
```

## Engineering worth describing

**One entrance.** Every request enters through a single front controller: secure session start,
security headers, route lookup, then authentication, role refresh, rate limiting, CSRF verification
and a request-body cap before any controller runs. The application refuses to start if a route is
missing its access level or allowed methods — a misconfiguration cannot become an open door.

**Bind variables everywhere**, explicit transaction control, and any transaction left open is rolled
back at shutdown. Paging is done in SQL with a hard cap rather than fetching everything and slicing.

**Testing without a QA environment.** A table-prefix setting rewrites every table name to a parallel
test set living beside the live tables, and the setup script needs an explicit flag before it will
touch live data. It is not a substitute for a staging environment, but it made changes safe to try.

**Long work runs detached.** Slide conversion starts a background worker with jobs tracked in a table
while the browser polls for status, instead of holding a request open.

**Self-hosted model.** The AI features run against the company's own inference server with an
OpenAI-style API, so employee and course data never leaves the network.

## My contribution

Feature work within an existing platform built by a team.

## What I would change

Most SQL still sits in controllers and services rather than in a repository layer. Moving it would
make the query surface reviewable in one place.
