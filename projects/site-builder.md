# Site Builder

**Role:** feature development · **Team project** · PHP 8.2, Oracle (PostgreSQL also supported)

## The problem

Every department wanted an intranet site. Each one became a ticket for IT, so sites were slow to
appear and inconsistent once they did.

## What the system does

Teams create their own site, pick a ready-made design, add pages, text, pictures and files through a
visual editor, and publish — without writing code. IT keeps control of who may see and change what.
It behaves much like a modern intranet site platform, but runs entirely on company servers with
nothing loaded from the internet at run time.

```mermaid
flowchart TB
  B[Browser] --> H[Router: typed params, rate limit, access level, CSRF]
  H --> C[Controllers: read the request]
  C --> S[Services: rules and permissions]
  S --> R[Repositories: SQL only]
  R --> D[(Oracle or PostgreSQL)]
  S --> F[[storage: media, exports]]
  C --> V[Views: escaped HTML]
```

## Engineering worth describing

**One rule per layer, enforced.** Controllers never write SQL. Services hold the rules and the
permission checks. Repositories hold SQL only and never read the request. Views escape on output. The
discipline is what keeps a 36-web-part editor from turning into a tangle.

**One SQL code base, two databases.** Production runs Oracle; PostgreSQL is supported from the same
queries by keeping to standard SQL and isolating dialect differences behind one database wrapper.

**Files are never served directly.** Uploads live outside the web root and are only delivered through
the application after a permission check.

**The editor.** A 24-column grid of sections and parts, settings forms generated from a part registry,
undo and autosave on a short sync interval with locks and recovered changes, plus version history.

## Scale

36 web-part types; designed for roughly 2,000 users, 5,000 pages and 100 GB of media on a single
server in its first year.

## My contribution

Feature work on a platform with several contributors — I am naming my part rather than the whole.

## What I would change

Static analysis is available but not yet enforced in the workflow. Wiring it into the review step
would catch a class of errors before a human has to.
