# ProofLoop

**Turn a correction into a scoped quality contract, then prove it belongs there.**

ProofLoop is an experimental companion to DeltaCore. DeltaCore replaces a way of working; ProofLoop tests whether a particular preference should carry forward, where it applies, and what it must not change.

## Run the demo

Requires Node.js 18+; no package installation or API key.

```sh
node demo.mjs
node --test proofloop.test.mjs
```

For the interactive version, run `python -m http.server 8000` in the repository and open [localhost:8000](http://localhost:8000). This serves `index.html` and its local ES modules. Click **Propose v2 → Run transfer checks → Approve v2**. The old version remains active until approval, and reset restores it.

### What the fixture demonstrates

1. A correction from *Account Settings* asks for a primary action on the main screen and an unchanged confirmation.
2. The engine proposes a single replacement for that team and task kind. The old snapshot and other scope remain unchanged.
3. On the distinct *Delivery Scheduler* fixture, the old proposal fails and the revised one passes the two explicit checks.
4. On a copy edit and a different team's project, the result is **not applicable**, not a pass.
5. Approval re-runs the transfer gate and refuses stale candidates.

## Boundaries

The scope and structured proposals are hand-authored, original synthetic fixtures. “Holdout” here means a separate fixture project, not a blind evaluation against a live model. This prototype does not infer taste from free text, generate patches, inspect browser UI, claim any model improvement, or sync data. The browser does not persist your demo session.

To adapt the test, change the inputs in [fixtures.mjs](fixtures.mjs) or import the pure functions from [proofloop.mjs](proofloop.mjs). The [skill](SKILL.md) describes how an agent should decide what is eligible to become a durable rule.
