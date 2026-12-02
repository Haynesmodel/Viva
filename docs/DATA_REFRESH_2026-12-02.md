# Viva data refresh — December 2, 2026

Source: the configured [ESPN league](https://fantasy.espn.com/football/league?leagueId=93002862&seasonId=2026),
using the existing server-side current-season and weekly roster adapters.
Snapshot generated at 2026-12-02T14:21:29Z. No credentials or raw ESPN responses are committed.

## Results and completeness

- Advance Current Season from Week 10 to Week 13: **72 finalized matchups
  through Week 12 and 12 scheduled matchups in Weeks 13–14**, with null scores
  for future games. No live or projected scores are published.
- Audit **all 144 team starter totals across Weeks 1–12** against finalized
  ESPN totals; every total agrees within 0.01 points. Bench slot 20 and IR
  slot 21 are excluded. No finalized zero-or-negative starter is omitted.
- Add six earned Shotguns: three in Week 11 and three in Week 12. The prior
  MR already contained all four Week 10 earned obligations.
- Reconcile all twelve submitted files: four exact duplicates and eight new
  assigned originals (nine owner completions), including Malcolm’s explicitly
  inferred redo under the user’s chronological-assignment instruction.
  Correct Mino’s chronology and remove
  the disproved November 12 carryover. See
  [submission evidence](SHOTGUN_SUBMISSIONS_2026-12-02.md).
- Archive: **174 obligations, 164 completed, 10 owed**. Deadline balances
  follow the documented Thursday 19:20 Chicago rule and oldest-debt-first
  assignment. No December 3 penalties are assessed before that cutoff.

## Newly finalized scores

| Week | Owner | Score | Opponent | Score |
|---:|---|---:|---|---:|
| 10 | Taylor | 133.92 | Seth | 147.96 |
| 10 | Marian | 133.22 | Dulberger | 145.42 |
| 10 | Kylie | 129.24 | Leah | 148.82 |
| 10 | Joe | 142.38 | Wei | 120.24 |
| 10 | Will | 86.10 | Erin | 123.68 |
| 10 | Malcolm | 123.80 | Mino | 122.72 |
| 11 | Seth | 111.20 | Marian | 144.22 |
| 11 | Dulberger | 119.86 | Kylie | 124.36 |
| 11 | Leah | 98.60 | Joe | 113.04 |
| 11 | Wei | 129.56 | Will | 85.90 |
| 11 | Erin | 117.90 | Malcolm | 130.06 |
| 11 | Mino | 142.54 | Taylor | 114.06 |
| 12 | Seth | 147.34 | Kylie | 133.14 |
| 12 | Dulberger | 124.16 | Joe | 159.52 |
| 12 | Leah | 71.36 | Will | 107.72 |
| 12 | Wei | 131.74 | Malcolm | 142.02 |
| 12 | Erin | 132.64 | Taylor | 190.72 |
| 12 | Mino | 120.90 | Marian | 173.50 |

## New earned obligations

| Week | Owner | Started player | Due |
|---:|---|---|---|
| 11 | Joe | Courtland Sutton (0 points) | 2026-11-26 |
| 11 | Will | Chargers D/ST (0 points) | 2026-11-26 |
| 11 | Malcolm | Rachaad White (0 points) | 2026-11-26 |
| 12 | Wei | Lions D/ST (0 points) | 2026-12-03 |
| 12 | Mino | Colston Loveland (-0.5 points) | 2026-12-03 |
| 12 | Marian | Ryan Flournoy (0 points) | 2026-12-03 |

## Remaining obligations

| Owner | Week | Cause | Due |
|---|---:|---|---|
| Leah | 10 | Started player: Patriots D/ST (-2 points) | 2026-11-19 |
| Leah | 11 | Carryover: Week 10 Patriots D/ST missed Nov 19 deadline | 2026-11-26 |
| Leah | 12 | Carryover: Week 11 Patriots D/ST carryover missed Nov 26 deadline | 2026-12-03 |
| Marian | 12 | Started player: Ryan Flournoy (0 points) | 2026-12-03 |
| Mino | 12 | Started player: Colston Loveland (-0.5 points) | 2026-12-03 |
| Wei | 12 | Started player: Lions D/ST (0 points) | 2026-12-03 |
| Will | 11 | Carryover: Week 10 Adonai Mitchell carryover missed Nov 19 deadline | 2026-11-26 |
| Will | 11 | Started player: Chargers D/ST (0 points) | 2026-11-26 |
| Will | 12 | Carryover: Week 11 Chargers D/ST missed Nov 26 deadline | 2026-12-03 |
| Will | 12 | Carryover: Week 11 Adonai Mitchell carryover missed Nov 26 deadline | 2026-12-03 |

## 2026 football-season counts

Includes completed and owed obligations dated September 2026 onward; excludes
January recordings from the prior football season. Redos stay separate from
score-earned and deadline obligations. The two redo records comprise Kylie’s
confirmed commissioner-required redo and Malcolm’s inferred redo; the latter
is not an independently verified scoring or deadline event.

| Owner | Earned | Carryovers | Redos | Owed |
|---|---:|---:|---:|---:|
| Dulberger | 2 | 0 | 0 | 0 |
| Erin | 6 | 1 | 0 | 0 |
| Joe | 6 | 0 | 0 | 0 |
| Kylie | 2 | 0 | 1 | 0 |
| Leah | 8 | 2 | 0 | 3 |
| Malcolm | 4 | 3 | 1 | 0 |
| Marian | 5 | 2 | 0 | 1 |
| Mino | 8 | 0 | 0 | 1 |
| Seth | 5 | 0 | 0 | 0 |
| Taylor | 2 | 0 | 0 | 0 |
| Wei | 9 | 2 | 0 | 1 |
| Will | 6 | 4 | 0 | 4 |
| **Total** | **63** | **14** | **2** | **10** |

## Validation notes

Required dependency audit initially failed on new Terser, cross-spawn, glob,
and minimatch advisories. The affected tools and their lockfile dependencies
were updated to patched versions; the repository audit now reports no findings.
The prior hosted WebKit route-matrix failure used a five-second assertion
during app boot. The route check now waits for global data loading to finish
with the existing 15-second startup allowance, then requires each route to
be ready. No application behavior is changed. Final test evidence is posted
on PR #41 against the pushed commit.
