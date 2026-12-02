# Viva data operations

This runbook keeps Viva's data reproducible and reviewable. Historical data is
fed by manually exported ESPN data; the separate current-season adapter is
guarded and review-PR-only as described below.

## Historical refresh

1. Export the required ESPN data locally. Do not place cookies, bearer tokens,
   session objects, credentials, or private account fields in the export.
2. Run the importer in candidate mode with an explicit season and mapping:

   ```bash
   python3 scripts/import_viva_espn.py --input /path/to/export.json \\
     --season 2025 --mapping scripts/viva_season_mapping.json \\
     --output-dir /tmp/viva-candidate
   ```

3. Inspect the candidate JSON and the importer summary. Verify owner aliases,
   team counts, dates, weeks, matchup orientation, and no duplicate games.
4. Promote only an approved candidate with `--promote`, then run
   `npm run generate:data` and `npm run test:assets`.
5. Review the generated diff and run the full unit/build/browser checks before
   opening a pull request.

The importer is fail-closed. It does not infer a season, follow another
league, call ESPN, or modify canonical assets in candidate mode.

## Current Season and historical Draft Spot

The configured `CurrentSeason.json` snapshot is present for the current
season. A credentialed refresh may update it only through the guarded Tuesday
workflow described below; the workflow opens a review PR and never publishes
directly to `main`.

Draft Spot is generated only from reviewed `draft_pick` fields in
`SeasonSummary.json`. Complete, verified draft order is currently populated for
the approved 2020–2025 seasons. A missing or unverified season must remain
unavailable; never infer its order from standings, finish, screenshots, or a
partial export.

### Historical draft-order enrichment

Historical draft order is a separate, commissioner-reviewed backfill. Prepare
one sanitized local file per season; retain only the season, the team name as
shown by ESPN, and the team's original draft position:

```json
{
  "season": 2025,
  "draft_order": [
    {"source_team_name": "Team name shown by ESPN", "draft_pick": 1}
  ]
}
```

Run candidate mode to an untracked directory and inspect both the candidate
summary and `draft-order-report.json`:

```bash
python3 scripts/enrich_viva_draft_order.py \
  --input /secure/local/viva-draft-2025.json \
  --season 2025 --mapping scripts/viva_season_mapping.json \
  --output-dir /tmp/viva-draft-candidate-2025
```

The command fails closed on private/session fields, wrong seasons, incomplete
or duplicate orders, out-of-range picks, and unknown or ambiguous owner names.
It never contacts ESPN, reads credentials, or writes under `assets/` in
candidate mode. The commissioner must reconcile the report against the
private source manifest and approve the exact owner-to-pick mapping. A season
that cannot be verified completely remains unavailable.

After approval, promote one season explicitly, then regenerate and validate the
derived assets in the normal reviewed data PR:

```bash
python3 scripts/enrich_viva_draft_order.py \
  --input /secure/local/viva-draft-2025.json \
  --season 2025 --mapping scripts/viva_season_mapping.json \
  --output-dir /tmp/viva-draft-promote-2025 --promote
npm run generate:data
npm run test:assets
```

Promotion changes only the selected season's optional `draft_pick` fields in
`SeasonSummary.json`; it never changes H2H, CurrentSeason, Rivalries,
Shotguns, owner presentation, or media. Keep Transactions and Player History
out of this workflow; they remain separately deferred scope. Never commit the
sanitized source files or a private commissioner manifest.

`scripts/import_viva_espn.py` is for a one-time historical import of a
sanitized, normalized local source. It does not call ESPN.

`scripts/refresh_viva_current_season.py` is the separate adapter for ESPN's
current season response. It only writes `CurrentSeason.json`, so an ongoing
season is never forced through finalized historical summary validation. It
requires the target season's team count, owner aliases, and a
`current_season` block in `scripts/viva_season_mapping.json` with the
commissioner-verified league key, regular/max weeks, playoff/bye/Last place
slots, standings tiebreakers, and any commissioner-verified `week_display_dates`
overrides. ESPN's matchup date and scoring-period `startDate` represent the
provider's scoring-period boundary; use a display-date override when that
boundary is not the date the league should show to users. The adapter also
normalizes ESPN's `NONE` playoff-tier sentinel to the empty regular-season
round.

## Tuesday current-season refresh

The `Refresh current season` workflow is scheduled for Tuesday at 10:17 AM
America/Chicago, but the schedule is guarded and runs only when repository
variable `VIVA_ESPN_ENABLED` is exactly the literal string `true`. Manual
dispatch is available while that gate is disabled and is the required proof
path before enabling the schedule.

Run this procedure without disclosing any secret value:

1. Check that the required repository variables
   `VIVA_ESPN_LEAGUE_ID`, `VIVA_ESPN_SEASON`, and `VIVA_MEDIA_BASE_URL` exist.
   For a private league, also check that the `VIVA_ESPN_S2` and
   `VIVA_ESPN_SWID` Actions secrets exist. Never print or copy their values.
2. In **Settings → Actions → General**, confirm workflow permissions provide
   `contents: write` and `pull-requests: write`, and that repository policy
   permits GitHub Actions to create review pull requests. The checked-in
   workflow does not approve or merge anything.
3. Keep the scheduled gate disabled. Use **Actions → Refresh current season →
   Run workflow** with the intended season, then inspect the run and any
   `automation/espn-current-season` pull request.
4. Review the normalized `CurrentSeason.json` and generated dependent assets,
   run the required CI checks, and merge a resulting PR only through normal
   maintainer review. A successful no-change run is also a valid proof result.
5. Only after a correct manual run or reviewed no-change result, set
   `VIVA_ESPN_ENABLED` to exact lowercase `true`. Record the next Tuesday
   10:17 AM America/Chicago expected run and review every resulting PR.
6. To pause future schedules, remove the variable or set it to any value other
   than `true`; manual dispatch remains available for diagnosis.

The workflow fetches and validates server-side, regenerates only
`CurrentSeason.json` plus its dependent generated assets, and opens/updates
`automation/espn-current-season` as a review PR. A no-change manual dispatch
proves the fetch, normalization, generation, and validation path, but does not
exercise review-PR permissions. When a changed run successfully pushes the
review branch and opens or updates its PR, it verifies the configured
`contents: write`/`pull-requests: write` policy; a new PR exercises
`gh pr create`, while an existing open PR exercises `gh pr edit`. It never
commits raw ESPN responses, credentials, or browser session data, and it never
merges its own PR. No administration-scoped preflight credential is used.

## Shotguns and external media

`assets/Shotguns.json` is the source of record for 174 rows: 164 completed and
media-backed, plus 10 owed through Week 12, reconciled December 2, 2026.
All 144 team starter totals through Week 12 match finalized ESPN scores. The
joint Mino/Leah recording settles both Week 9 obligations before their deadline;
Mino’s later recording moves to Week 10 David Montgomery and his previously
inferred November 12 carryover is removed. Seven documented deadline
carryovers are added under the existing rule. Four resubmissions are exact
duplicates. Malcolm’s additional November 30 recording is included as an
inferred redo; its original cause remains unconfirmed. See
[submission evidence](SHOTGUN_SUBMISSIONS_2026-12-02.md) and
[score refresh](DATA_REFRESH_2026-12-02.md) for assignments, hashes, and balances.
The December 3 cutoff has not passed.

The November 20 reconciliation and its Mino assignment are superseded by the
joint-recording evidence above; its historical report remains available at
[SHOTGUN_SUBMISSIONS_2026-11-20.md](SHOTGUN_SUBMISSIONS_2026-11-20.md).

The November 12 reconciliation contained 155 rows: 151 completed and 4 owed.
The refresh adds four Week 9 starter obligations and reconciles three new
recordings and seven exact duplicates. Erin’s Week 7 obligation was completed
November 4, after its October 29 deadline; its previously missing Week 8
carryover is added and completed by her November 5 recording. Erin’s later
November 5 clip completes Week 8 Ravens D/ST, and Leah’s November 5 clip
completes Week 8 Tre Tucker. Both owners completed before the November 5
cutoff, so no carryover from that cutoff is due. See
[`SHOTGUN_SUBMISSIONS_2026-11-12.md`](SHOTGUN_SUBMISSIONS_2026-11-12.md) for
the recording timestamps, hashes, and assignments.
The November 12 7:20 p.m. America/Chicago cutoff had not yet passed at that
snapshot time; that refresh did not assess carryovers from the cutoff. See
[`DATA_REFRESH_2026-11-12.md`](DATA_REFRESH_2026-11-12.md) for source checks,
results, and the 2026 season leaderboards.

The November 5 reconciliation left two owed Week 8 obligations (Erin’s
Ravens D/ST and Leah’s Tre Tucker). Six new recordings complete Wei,
Seth, and Malcolm’s Week 8 obligations, Erin’s oldest open obligation (Week 7),
and Marian’s two carryovers. Marian’s resubmitted `IMG_6298.mov` is an exact
duplicate of her already-counted Week 6 recording. See
[`SHOTGUN_SUBMISSIONS_2026-11-05.md`](SHOTGUN_SUBMISSIONS_2026-11-05.md) for
the recording timestamps, hashes, and assignments.
Joe’s Zay Flowers completion and Will’s Will Reichard and Omar Cooper Jr.
completions retain their November 1 matchup dates, IDs, and media references;
rerunning the finalized-week report adds no duplicate obligations.

Nine videos received November 2 completed Marian’s Week 6 obligation, five
Week 7 obligations, and those three Week 8 obligations. That reconciliation
tracked Erin’s Week 7 Ravens D/ST and Marian’s two deadline carryovers
(Weeks 7–8); the November 12 review also restores Erin’s missing October 29
carryover using the recording dates and commissioner clarification.
Marian’s November 2 recording missed the October 22 and
October 29 Thursday cutoffs. No additional Wei carryover is assigned from the
recording timestamp; the five new records are score-based Week 8 obligations.

Keep IDs, owner, week, date, cause, due date, completion, and `media_key` stable. Do not commit video bytes to the Pages
artifact. The reviewed external Viva media origin is supplied through
`VITE_VIVA_MEDIA_BASE_URL`; run:

```bash
npm run check:viva-media
VITE_BASE_PATH=/ npm run build
```

The media audit must report zero video files in `dist/`, every local clip must
have exactly one completed Shotguns media key, and every external-only key must
respond successfully from the configured media origin.

### Weekly Shotguns check

After the current-season ESPN refresh, inspect a finalized week with the
starter-level report. ESPN slot 23 is a starting FLEX slot; only bench (20) and
injured reserve (21) are excluded. A score
of zero or below creates one owed Shotgun for that owner:

An unfinished Shotgun at 7:20 p.m. America/Chicago on the following Thursday
adds one carryover obligation for the next week. Review completion timing and
append the carryover explicitly; the ESPN report only detects score-based
obligations. Wei's Week 2 Lions D/ST Shotgun was completed October 1, after
the September 24 deadline. His Week 3 carryover missed the October 1 cutoff,
so a Week 4 carryover was added. Both carryovers were completed October 2–3.
Malcolm's Week 4 Broncos D/ST clip was recorded October 11, after the
October 8 cutoff; its Week 5 carryover was completed from the October 9
four-shotgun recording.
Malcolm's Week 4 Rachaad White clip was recorded October 9, also after the
October 8 cutoff. Its Week 5 carryover was added and completed from the same
four-shotgun recording. The Broncos carryover was also completed from that
recording. Three distinct media keys reference the same four-shotgun source
file so each completed obligation retains a unique key. One shotgun in that
recording and a separate October 11 clip have no remaining documented
obligation; see `SHOTGUN_SUBMISSIONS_2026-10-15.md` before assigning either.

The guarded `Refresh weekly Shotguns` workflow runs automatically at 10:47 AM
America/Chicago on Tuesdays when `VIVA_ESPN_ENABLED` is exactly `true`. It
uses the GitHub Actions variables and secrets, and opens or updates the
`automation/shotguns-weekly` review PR. Use manual workflow dispatch when a
specific week needs to be rerun.

```bash
npm run report:shotguns -- --league-id "$VIVA_ESPN_LEAGUE_ID" \
  --season 2026 --week 1
```

Use the same `ESPN_S2` and `ESPN_SWID` environment variables as the current-
season refresh when the league is private. Review the listed team scores and
candidate rows, then rerun with `--promote` to append approved owed records.
The command is idempotent by owner/week/date/player ID. When a video arrives,
upload it to the R2 media host, set the matching row's `media_key`, mark it
completed, regenerate the manifest, and run `npm run test:assets` before the
normal data PR.

## Deployment and rollback

Deploy only a reviewed PR whose generated assets, bundle audit, media audit,
Chromium, WebKit smoke, accessibility, and coverage checks pass. After deploy,
verify the core routes, Shotguns owed/completed states, modal playback, mobile
layout, dark mode, optional-state messaging, and Transactions absence.

For rollback, redeploy the last known-good Viva artifact and restore the prior
manifest/media-origin configuration. Restore source JSON and generated output
as one coherent snapshot, then rerun the asset and build checks. Do not modify
the reference repository or add automation without a new approved scope.

## Apex-domain cutover and rollback

The canonical site URL is `https://taylorsahoefantasy.com/`. GitHub Pages owns
the site and certificate; `www.taylorsahoefantasy.com` is a redirect alias, and
`media.taylorsahoefantasy.com` remains the separate Shotguns media host.

Before public DNS changes, the owner verifies the domain with GitHub and sets
the Pages custom domain to the exact apex hostname and complete GitHub's
verification before merging or deploying the root-base PR. The main push
workflow checks the Pages API and refuses to package/deploy the root-base
artifact while the custom domain is unset, different, or unverified. Then
create only the documented DNS-only GitHub Pages apex records
and the direct `www` CNAME to `Haynesmodel.github.io`; do not proxy them, add a
wildcard, or modify the media record. Enable Enforce HTTPS only after Pages
reports the certificate ready and an apex HTTPS request succeeds. Record the
apex, `www`, root-route, media, and legacy project-URL checks after
propagation.

If activation fails, keep the old
`https://haynesmodel.github.io/Viva/` URL as the availability reference. If the
root-base artifact has already deployed, first revert the root-base PR and
wait for the restored `/Viva/` build to deploy and verify at that URL. Only
then remove the Pages custom-domain setting and the new apex/`www` web
records. Never roll back by changing the media host, data assets, owner
records, or Shotguns keys.

## Deferred scope

Transactions and Player History remain out of scope. Historical ESPN import
and draft enrichment remain manual, candidate-first, and commissioner-reviewed;
they do not infer or fill unverified seasons. Credentialed current-season
refresh is implemented but remains guarded until the manual proof and review
steps above are complete. Do not reintroduce unrelated Sleeper workflows or
new ESPN data surfaces without a separately approved data/security contract.
