# BACKTEST-5 — Result

**Status: COMPLETE.** Frozen 2026-11-19 (commit `9b3854a`); arms run 2026-11-22.
Scoring: blind reviewer (isolated agent, unseen arm identity), strict semantic
match against the frozen key. This file and `DECISION.json` are written after
all arm outputs existed; the key was sealed before any arm ran.

## Verdict (per §7, fixed in advance)

> **CUT THE SIMULATION.** B ≤ A.

| Arm | Mean recall@5 | Mean recall@10 |
|---|---|---|
| A — frozen single-prompt baseline | **0.521** | 0.656 |
| B — full Murmur pipeline (host model) | 0.500 | 0.500 |
| C — extraction ablation (no simulation) | 0.458 | 0.594 |

- Paired **B − A = −0.021** on mean recall@5.
- **B ≥ A on 5/8 cases** (needs ≥6).
- C does not beat A either (−0.063).

Per the pre-registered rule: *"Cut the simulation if B ≤ A — regardless of how
good C looks."* Both conditions for PRODUCT fail (B−A < 0.15 and <6/8).

## Per-case recall@5

| case | A | B | C | B−A |
|---|---|---|---|---|
| reddit-api | 0.75 | 1.00 | 0.75 | +0.25 |
| redis-licensing | 0.67 | 1.00 | 1.00 | +0.33 |
| twitter-api | 0.25 | 0.75 | 0.00 | +0.50 |
| unity-runtime-fee | 0.67 | 0.67 | 1.00 | 0.00 |
| hashicorp-bsl | 0.33 | 0.33 | 0.33 | 0.00 |
| broadcom-vmware | 0.50 | 0.25 | 0.25 | −0.25 |
| docker-hub-free-team | 0.33 | 0.00 | 0.00 | −0.33 |
| heroku-free-tier | 0.67 | 0.00 | 0.00 | −0.67 |

## Read of the result

- The **simulation is not where the value is.** A single well-written prompt
  (Arm A) matches as many real objection themes as the full persona simulation
  (Arm B), and the extraction+precedent ablation (Arm C) is slightly worse. The
  honest product conclusion is the one the protocol was designed to force:
  do not sell the simulation.
- B wins where the change's objection grammar is **mechanism-specific and the
  announcement is thin** (twitter +0.50, redis +0.33, reddit +0.25). B loses
  badly where the key themes are **already conceded or fully stated in the
  announcement** (heroku −0.67, docker −0.33) — the simulation adds nothing
  once the answer is pre-empted, and can crowd it out.
- The discriminating subset (un-pre-empted themes) is where B should have won;
  it did not win enough. Mean pre-emption was 0.52 (A), 0.41 (B), 0.36 (C).

## Methodology + integrity notes (disclosed, not hidden)

- **Arm A** = the frozen §5 prompt, one call per case, 8 isolated agents, no
  access to the key. **Arm C** = announcement + retrieved public precedent
  themes from the *other* 7 cases (no per-case simulation). **Arm B** = the full
  `world_init → seeds → ontology → graph → personas → 3 sim rounds → dossier`
  pipeline with a host model authoring every submission.
- **Host model**: the environment's configured model (a free-tier model) was
  used for all arms. Same-model arms keep the comparison fair, but the absolute
  numbers are model-bound; a stronger model could raise all three arms.
- **Contamination found and fixed.** The first Arm B batch leaked the host
  `MURMUR_WORKSPACE` env into spawned servers, so several arms shared one world
  (cross-case contamination). Detected via export-path/header mismatches, the
  driver was changed to **force `MURMUR_WORKSPACE` per case**, the contaminated
  runs were wiped, and all 8 cases re-run clean. Post-fix verification: each
  world has exactly 1 correctly-named world; posts are case-specific (the only
  cross-case token, "unity", is the common noun, not the engine). The contaminated
  first batch was discarded and is **not** part of this result.
- **Arm B scoring source** = the model-authored dossier (`submits/07-dossier.json`),
  engine-validated (postIds resolve, labels ≤10 words, no unverified figures).
  Some `dossier-export.json` receipts were cross-wired in the contaminated batch;
  those receipts are not used for scoring.
- **Freeze integrity**: `themes.json` (27 themes, each ≥2 independent verbatim-
  verified citations), 8 blind announcements with SHA-256, and the Arm A prompt
  were committed *before* any arm output existed (commit `9b3854a`).

## Reproduce

```
# key + blind inputs (frozen)
bench/data-backtest/themes.json
bench/data-backtest/announcements/*.blind.txt
# arms
bench/data-backtest/arms/{a,c}/<case>.json
bench/data-backtest/arms/b/<case>.submission.json
# blind scoring
bench/data-backtest/scoring/submission-{1,2,3}.json
# decision
bench/data-backtest/DECISION.json
```

Limitations (from §10, unchanged): N=8; themes coarser than comments;
survivorship (all 8 cases blew up); the key is retrospective.