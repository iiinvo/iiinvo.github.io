# SSC — Site Status Console

**Role:** main developer · **Team project** · PHP, Oracle

## The problem

Reports moved between people by email. Nobody could say where a given report was, who was holding it,
or whether it had been approved — so the answer was always another email.

## What the system does

Report submission and approval with an explicit lifecycle: **submit, approve, transfer, resend, track**
— plus notices, a pending queue per person, and full history.

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Submitted: submit
  Submitted --> Approved: approve
  Submitted --> Returned: send back
  Returned --> Submitted: resend
  Submitted --> Transferred: transfer to another approver
  Transferred --> Approved: approve
  Approved --> [*]
```

## Engineering worth describing

**It is a state machine, and treating it as one is the whole design.** Every report has a state and a
set of legal transitions. Actions are not buttons that update a column; they are transitions that are
either allowed for this user in this state or refused — and recorded either way.

**The pending queue is the product.** The value is not storing reports, it is that nobody has to ask
where one is.

**History over current state.** Keeping every transition with who and when makes the console
answerable after the fact, not just accurate right now.

## What I would change

Make the transition table explicit in one place in code, so adding a state is a configuration change
rather than an edit across several screens.
