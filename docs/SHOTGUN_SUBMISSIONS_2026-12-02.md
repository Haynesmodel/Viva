# Shotgun submissions reconciled December 2, 2026

Continues [PR #41](https://github.com/Haynesmodel/Viva/pull/41) from
`105f8b97b848098a5284f1b49a2297936468a386`. Twelve submissions resolve to
four exact duplicates and eight new originals. Eight new recordings receive
nine completion credits because the joint clip contains one shotgun per owner.
Malcolm’s third recording is included as an inferred redo under the user’s
instruction to make the best chronological assignment; its cause is unconfirmed.

## Recording evidence and assignments

Times use embedded `com.apple.quicktime.creationdate` converted to
America/Chicago; container export times are not deadline evidence. Contact
sheets confirm distinct recordings and the joint completion. All four duplicates
match existing object byte counts, MD5 ETags, and streamed SHA-256 hashes.

| Owner | Original | Recorded (CST) | Assignment |
|---|---|---|---|
| Malcolm | `IMG_6613.mov` | 2026-11-30 16:37:32 | Inferred redo following the Week 12 carryover recording made 4 minutes 55 seconds earlier. User authorized the best chronological guess; original cause is unconfirmed. No new score-earned or deadline obligation is inferred. |
| Malcolm | `IMG_6611.mov` | 2026-11-30 16:32:37 | Completes the Week 12 carryover from Week 11 Rachaad White missing the Nov 26 cutoff. |
| Will | `IMG_7180.MOV` | 2026-11-29 21:20:45 | Completes the oldest remaining debt: Week 10 Adonai Mitchell carryover. Later carryovers and Week 11 Chargers D/ST remain owed. |
| Malcolm | `IMG_6504.mov` | 2026-11-26 21:44:16 | Completes Week 11 Rachaad White after the Nov 26 cutoff; a separate carryover is required. |
| Will | `IMG_7179.mov` | 2026-11-26 13:48:20 | Completes Week 9 Adonai Mitchell; Nov 12 and Nov 19 cutoffs had already been missed. |
| Joe | `IMG_2657.mov` | 2026-11-25 17:11:19 | Completes Week 11 Courtland Sutton before the Nov 26 cutoff. |
| Kylie | `IMG_3186.mov` | 2026-11-19 20:33:50 | Exact duplicate of the already credited commissioner-required redo; no new credit or upload. |
| Wei | `IMG_7856.mov` | 2026-11-19 18:38:56 | Exact duplicate of the already credited Week 10 Jordan Addison completion; no new credit or upload. |
| Joe | `IMG_2650.mov` | 2026-11-18 21:56:09 | Exact duplicate of the already credited Week 10 Omar Cooper Jr. completion; no new credit or upload. |
| Mino | `IMG_5376.mov` | 2026-11-15 16:54:08 | Exact duplicate of a hosted original. Reassigned from Week 9 George Pickens to Week 10 David Montgomery after the earlier joint clip was supplied; one credit retained. |
| Marian | `IMG_6409.mov` | 2026-11-12 19:12:13 | Completes Week 9 Ladd McConkey at 19:12, before the Nov 12 19:20 cutoff. |
| Mino and Leah | `IMG_5320.mov` | 2026-11-12 18:01:55 | Joint recording: one shotgun each by Mino and Leah completes their Week 9 George Pickens and Patriots D/ST obligations before the Nov 12 cutoff. |

## Correcting the prior Mino assignment

The November 12 joint recording completes Mino’s Week 9 George Pickens and
Leah’s Week 9 Patriots D/ST before 7:20 p.m. Mino’s November 15 `IMG_5376.mov`
therefore completes Week 10 David Montgomery. The previously inferred
`shotgun-mino-2026-11-12-week-10-carryover` is removed: its missed deadline
did not occur. Both earned-obligation IDs, dates, causes, and due dates stay
unchanged. The hosted `Mino/IMG_5376.mov` object stays unchanged and is
referenced exactly once. This supersedes the Mino assignment and balances in
[the November 20 report](SHOTGUN_SUBMISSIONS_2026-11-20.md).

The joint original is hosted at both `Mino/IMG_5320.mov` and
`Leah/IMG_5320.mov`, with identical bytes and hashes. This follows the existing
multi-completion recording convention while retaining one unique key per
completed obligation. It represents one credit per person, not two for one owner.

## Deadline reconciliation

The runbook defines a cutoff of Thursday 7:20 p.m. America/Chicago, including
November 26. No Thanksgiving exception is documented. Completion clips settle
the oldest outstanding obligation; missing original and carryover obligations
are not counted as the same completion. A missed carryover creates its next
weekly successor, rather than repeatedly penalizing its parent.

- Leah’s Week 10 Patriots D/ST remains owed. Its November 19 missed deadline
  creates a Week 11 carryover; that carryover misses November 26 and creates
  a Week 12 carryover, due December 3. Her joint Week 9 clip incurs no penalty.
- Will’s Week 9 Adonai Mitchell misses November 12, creating a Week 10
  carryover. That misses November 19 and creates a Week 11 carryover. His
  November 26 13:48 clip settles the original; the Week 11 carryover still
  misses November 26 and creates a Week 12 carryover. His Week 11 Chargers
  D/ST also misses November 26 and creates a separate Week 12 carryover.
  The November 29 clip settles the older Week 10 carryover; three later debts
  remain owed along with Week 11 Chargers D/ST.
- Malcolm’s November 26 21:44 recording completes Week 11 Rachaad White
  after the cutoff. One Week 12 carryover is added and completed by his
  November 30 16:32 recording. The 16:37 recording follows 4 minutes 55 seconds
  later. With the user’s
  authorization to make the best chronological guess, it is included as an
  inferred redo of the immediately preceding completion. Its original cause
  remains unconfirmed; no extra score-earned or carryover debt is invented.

The user confirmed applying the documented deadline/oldest-debt-first rule
and instructed: “Unsure. Take your best guess based on time and when they
were sent” for Malcolm’s extra recordings. Recording metadata supplies the
chronology; this chat’s submission order differs and supplies no historical
send timestamps. The third recording’s redo cause is therefore an explicit
inference, with no week or due date assigned. The next
December 3 cutoff has not passed as of this December 2 refresh.

## Original-file integrity

The nine assigned object keys from eight new originals are verified with
HEAD byte counts, streamed SHA-256, and HTTP 206 byte-range responses. Existing
objects are never overwritten. All eight new originals are uploaded, including
the inferred redo.
No video bytes or raw provider responses are committed to Git or the site artifact.

| Original | Bytes | SHA-256 |
|---|---:|---|
| `Malcolm/IMG_6613.mov` | 68245602 | `af21ef17e90d4ec8990a15b23920e543a180e9373c9b05a0492f02c009535c72` |
| `Malcolm/IMG_6611.mov` | 100254619 | `de7773238e13e7524ba1458a76314acefd89941fcad06104d10256cbf1e0ae46` |
| `Will/IMG_7180.MOV` | 32532016 | `6dff20979a54f79899fe6e9bad30f23445ad60b76e6b6e45b554c18e3eef07ce` |
| `Malcolm/IMG_6504.mov` | 38032305 | `195e36574846ef5f2bb153cac2f86fb700a55b72c5cefaa1d3b593cddb46ed1f` |
| `Will/IMG_7179.mov` | 13523894 | `a003c14a86ac12dd9a9655e797bc2fb60f9027ad71b3ef59f94b0b2f3839879e` |
| `Joe/IMG_2657.mov` | 6539822 | `a05616a4b328ac06ada50193573b396fa8a22599c04b15a6ab059bc63b350dcf` |
| `Kylie/IMG_3186.mov` | 24193907 | `0e38b288fd80886c16234fc8addb2f785ba9e3f2b513071e5dcff13eb42df68a` |
| `Wei/IMG_7856.mov` | 13034451 | `f0aca4d14bbe87c291964184eeca657a692eef70eb1422c6db38bfe31cdbb35a` |
| `Joe/IMG_2650.mov` | 10768986 | `268c9a5d811062e78c757dfc10b315ce18bf5f09d8c7e435486a89cbee24cfd8` |
| `Mino/IMG_5376.mov` | 41674813 | `a3b93799ae39d7e8cb24e3e60abd58909d2a1fa9f6ccae2df0515b328c136cf8` |
| `Marian/IMG_6409.mov` | 13208028 | `011edaa286b50435fa501be0898376bedbdd1ecc58f5957c1cb552b1855d95bf` |
| `Mino and Leah/IMG_5320.mov` | 49418687 | `0608d97f9d5659c68aceb157c5863256fb9cd5ecd614c0913b4e585c873c8b7f` |

## Ledger totals

The archive contains **174 obligations: 164 completed and 10 owed**. Relative
to the previous MR head: six earned obligations and seven supported carryovers
and one inferred redo are added; the disproved Mino carryover is removed; nine
new completion credits are added. All previous completed records except the
corrected Mino media assignment remain unchanged. No recording receives duplicate credit.

The 2026 football season contains **63 earned obligations, 14 carryovers, and
1 commissioner-required redo and 1 inferred redo**. January 2026 recordings
belong to the prior football season. See [the score refresh](DATA_REFRESH_2026-12-02.md) for the
remaining debts and source checks.
