# Contract changelog

Contract versions follow Semantic Versioning. Every release also declares an
operational impact level:

- `routine`: generated content changes without lifecycle or routing changes;
- `important`: behavior changes that require consumer review;
- `system`: coordinated routing, runtime, or multi-repository cutover.

## 2.0.0 - 2026-12-06

Impact: `system`

Accepted on 2026-12-06. SolidStats runs the
[governed writer and backup job at revision `84a4a54`][solidstats-runtime-2].
The live writer reached deployment generation 158 with governance source
SHA-256 `bea21733dea4c59486a9643b5ad90493b9741cc2174387ef45f6d36946d2daf9`.
The authenticated public route and a fresh Codex client exposed exactly the
nine scoped operations. The isolated suite exercised the write guards and
operator route. The live backup coordinator completed its restoration oracle
and reactivated the SolidStats backup timer.

[solidstats-runtime-2]: https://github.com/solid-stats/infrastructure/tree/84a4a54eb2cc71c10a3c904d4597c47748be40f6

- Require accepted server-side SolidStats memory operations before activating
  revised consumer rules.
- Allow revision-checked corrections to active drawer content and exact
  bidirectional links, including verified archive targets. Keep archive
  records immutable and separate curator-controlled changes.
- Define no-memory mode, coverage restoration, evidence for remembered
  arrangements, and reconciliation after ambiguous writes.
- Use GPT-6.2 Sol with high reasoning for standard and heavy GSD roles,
  including plan checking, code review, and post-execution verification.
  Use GPT-6 Luna with extra-high reasoning for light roles.

## 1.3.1 - 2026-10-24

Impact: `important`

- Limit the shared contract to SolidStats project memory and its knowledge
  ownership; remove policy for independently governed memory destinations.
- Defer other relevant sources to their own contracts while preventing them
  from substituting for SolidStats project memory.
- Preserve external recall, thematic search and refinement, coordinator-only
  access, and the existing SolidStats lifecycle and outage rules.

## 1.3.0 - 2026-10-24

Impact: `important`

- Select recall sources by task subject and usefulness, including external and
  cross-project work, without importing source repository rules.
- Replace mandatory five-wing federation and archive search promotion gates
  with thematic whole-palace discovery, bounded adaptive limits, and optional
  wing or room refinement for noise and misses.
- Distinguish recall sources, destination owners, and instruction scope;
  preserve project facts while allowing truly independent reusable conclusions
  to follow their own owner's capture rules.
- Preserve SolidStats isolation, coordinator-only memory access, immutable
  archives, verification, capture, correction, and outage boundaries.

## 1.2.0 - 2026-08-25

Impact: `important`

- Standardize SolidStats GSD projects on the Codex autonomous performance
  baseline: YOLO mode, standard granularity, the effective 400K context
  window, parallel worktrees, and bounded dynamic model escalation.
- Route mapping and exploration to GPT-5.6 Luna Medium, plan execution and
  plan checks to GPT-5.6 Terra Medium, and phase-wide review and verification
  to GPT-5.6 Sol Medium.
- Remove redundant research-before-questions work, inline plans with up to
  three tasks, and use standard code-review depth by default.
- Let the autonomous coordinator choose coarse planning only for an obviously
  simple, low-risk phase and default to standard whenever classification is
  uncertain.
- Keep Smart Discuss autonomous and non-interactive instead of globally
  discarding phase context.

## 1.1.0 - 2026-08-25

Impact: `important`

- Stop self-materializing the shared consumer block into the canonical
  repository's root `AGENTS.md`.
- Replace the embedded consumer contract with a thin root bridge to a committed
  companion `AGENTS.md`.
- Make the four-file companion bundle fail-closed without adding a task-start
  remote update check or a second version number.
- Preserve the existing consumer `AGENTS.md` line-length lint scope while
  replacing the embedded block.

## 1.0.0 - 2026-08-25

Impact: `system`

- Isolate SolidStats project memory behind `solidstats_memory`.
- Replace repository-named active wings with role wings and immutable archive
  wings.
- Add the canonical `MEMORY.md` lifecycle and manual `GSD.md` adapter.
- Disable GSD's incompatible native MemPalace capability fail-closed.
- Materialize versioned companion contracts into every consumer repository.
- Replace GitHub App release PRs with a fail-closed local batch rollout.
