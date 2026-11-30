# Assessment Application Service — P0.2a, internal pilot

The pilot reuses `practice_domain::assessment::Sessions` and the existing pack adapter. It is not wired into Axum and does not change any learner's grades or existing exam history. The current Revision5 JavaScript flow remains authoritative.

## Contract exercised by the Rust tests

- A trusted server policy supplies the versioned form and question order, a server-generated session ID and deadline from a trusted clock. `start` pins the question prompts, option IDs/text, deadline and private scoring state. The actor and retry key identify a repeated start even if the active form later changes.
- The learner owns the session. Resume returns a versioned draft. A stale conflicting save is rejected; a retry of the latest accepted save returns that version without writing again. No new save is accepted at or after the deadline or after submission.
- Submit freezes the last accepted draft. A repeat returns the original receipt even if an essay review has since changed the current result. A result lookup never submits a draft. Objective scoring uses the existing exact-set behavior; the total is null pending rubric review.
- JSON projection is allowlisted. Prompts and option text are visible to the learner who owns the session, but keys, explanations, sample answers, and rubric internals are not serialized. This does **not** make the public practice bank private: the legacy static site/official practice catalog already expose answers. A high-stakes exam needs a separate private question and essay pool with an explicit release policy.
- Caller constructors are trust boundaries for a future adapter, not authentication. Only in-process trusted code can supply those parameters at present; never deserialize caller or policy from a request. The reviewer role alone is not a production grant: enforce per-session reviewer assignment and audit before exposing a review endpoint.

## Next deployable slice

1. Run `cargo test --test assessment_service`, `cargo test` and the domain suite on a Rust-enabled host. Keep the four integration cases separate from Node results.
2. Replace volatile state with a transactional PostgreSQL adapter: one transaction per start/save/submit/review, unique owner + retry key, preserve original receipt, snapshot prompts/options/keys/rubric version, and perform a conditional same-owner write at the expected version. Store rubric edits and actor audit in the same transaction. Prove retry/concurrency across processes and restart with two learners; no persistence claims until then.
3. Verify JWT signatures and enforce owner or assigned reviewer on every route. Keep official routes disabled and continue Revision5 scoring until parity, privacy, migration and rollback gates pass. No cloud or GitHub production write was made here.
