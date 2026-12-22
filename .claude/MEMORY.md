# Project Memory

## Project Overview
- **Name**: SPOKES Employability Skills Curriculum
- **Description**: 6 self-contained interactive HTML lesson decks + dashboard launcher, validated against SPOKES-STANDARD.md; plus BeSpoke, the instructor visual-design wizard for the next 6 lessons
- **Tech stack**: Static HTML/CSS/JS (one index.html per lesson), Python validator/tooling, no build step. BeSpoke: static wizard on GitHub Pages + Netlify function (Node 22) for shared Save/Open/Send. Node only for tests (Playwright, axe-core)
- **Repo**: origin = doclegg05/Curriculum-Employability-Skills (dev); publisher = SPOKES-Skills/Employability-Skills-Curriculum (public Pages); t9 = /Volumes/T9 backup mirror

## Current Status
(as of 2026-12-01; hosted BeSpoke lines as of 2026-11-06)
- **`main` is `1277fb3`** (2026-11-18): lesson polish and SPOKES handouts (#73 to #75) and BeSpoke fixes F1 to F13 (#76, #77) are merged. No work between 2026-11-18 and 2026-12-01.
- **Branch `t3/full-codebase-design-review`** (2026-12-01): Batch 1 of the December 1 review, pull request 78 open for Britt. Page-only: the Netlify service needs no deploy (its files are unchanged since the #70 deploy).
- **BeSpoke is live and ready for hosted checks.** Pages serves `main`; the Netlify service is deploy `6ae4a32718993eaabe906eaf` from `fdf6fe4` (2026-10-30, [[bespoke-netlify-deploy]] in auto-memory). No service file changed since: PRs #68 (team code first, Send pop-up) and #69 (session switching, C1/C2) are page-only.
  - Team codes: all six open with edit access; a fake code and another lesson's code get 403 (2026-10-30).
  - View links: `BESPOKE_VIEW_KEYS` is set and live. On 2026-11-04 all six view codes opened with `access: view`; history and status with a view code got 403 `view`. Files in `~/BeSpoke-private/codes-2026-10-14/` (`view-links.html` to pin).
  - Hosted Save, Open and Send passed 2026-10-30 (first v2 design through the hosted path; test PRs #66 and #67 closed, not merged).
  - Saved designs: only `goal-setting` and `money-management` on `bespoke-drafts`, all Britt's tests. Plan: after Britt's hosted checks, delete the `bespoke-drafts` branch; the service recreates it from `main` on the next save, as before 2026-10-30.
- **PRs #70 and #71 merged 2026-11-05.** The #70 service deploy (`6aecad45`) kept the same function digest because the server bundle only uses `validateDesign`; the fix is page-only.
- **PR #72 merged** (`511a810`): the saved-design card and status badge. Not yet covered by a hosted check.
- **Rate limit unproven.** The service config sets Netlify's per-address limit (120 a minute). On 2026-11-04, 135 wrong-code POSTs sent one at a time all got 403 and none got 429; they may have spread past one minute. A parallel burst was blocked by the auto-mode classifier.
- **Merged since October 22:** open design standard (#61), BeSpoke open standard Part 1 (#56, #60; #59 closed, its work landed through #60), 8-character codes and `--reissue` (#51), print slides (#50), offline lessons package (#52), Coordinator note (#64, #65), Money Management lesson structure (#63).
- **Six existing lessons: OUT OF QA, READY FOR TEACHING** (Britt, 2026-09-23).
- **Phase 2 (Round 2):** Goal Setting, Money Management (Budget), Professionalism and Diversity, Knowing Your Rights in the Workplace, Communicating Assertively, Workplace Ethics. Unbuilt; March 2027 soft target. Building needs separate Britt authorization and complete approved content. `scripts/bespoke-apply-selection.py` still rejects v2, so an approved design goes into a lesson by hand through `build-contract.json` and `design.css`.
- **Money Management intro animation narrated** (PR #46, 2026-10-09). Rebuild steps: `lesson-Money-Management/intro-narration/script.md`.

## Last Session
- **Date**: 2026-12-01
- **What we worked on**: a whole-project review (`docs/qa-reports/project-review-2026-12-01.md`, with a same-day follow-up section), then Batch 1 on Britt's direction.
- **Lessons**: one key handler, swipe guard and reduced-motion rule, identical in all six decks and the template. Space on a video stays with the player; PageDown and PageUp always move the deck; a mouse click on a tab hands the keyboard back; keys stop while the print dialog is open; flip cards turn on a click; a "Hide menu" button sits under each lesson title. `SPOKES-STANDARD.md`: NAV-09, NAV-10, NAV-14, RDM-01 rewritten, NAV-15 and NAV-16 added, TYP-06 says 12px.
- **BeSpoke and service**: the `issues` trigger is gone from `spoke-signals.yml` (a test fails if it returns); a recovered draft waits for Save for the team (`bespoke/recovered-draft.mjs`); five service behaviours gained tests; README and handoff docs say v2 is live; the setup guide covers a No-expiration token and turning codes off after a round.
- **Gate**: `scripts/test-lesson-navigation.mjs` is in `quality.sh`. A run that skips the browser checks fails unless `QUALITY_ALLOW_SKIP=1`. CI uses Node 22.
- **Evidence**: navigation test 61 failures before, then 115 pass, 0 fail, 2 known gaps. Non-browser gate section green (325 node tests, 176 Python tests). The gate's browser steps were run one by one in the sandbox: 31 pass, including the offline package. Eight cannot run there (seven save a download, and the print-slides tests print a PDF), so the pull request's `quality` run is their proof. Greptile's one comment (count the press when Space is on a button) was fixed in `fa25bf1`.
- **Where we left off**: Britt merges the pull request, replaces the service token with a No-expiration one (before 2026-12-21), runs one hosted Save, Open and Send, then sends the teacher email.

## Open Items
- [ ] **Review of 2026-12-01** (`docs/qa-reports/project-review-2026-12-01.md`): Batch 1 done on the branch. Britt's calls: rebuild the five Time Management text pictures (three carry another creator's name); which way to give the BeSpoke slide more room on Make it yours (it gets 29% of a 1366x768 screen; tightening the top would give about 51%); drop the old wizard (D2; it also holds a now-dead "Open prepared GitHub issue" button); `.nojekyll`; the 75 MB of unreferenced files; the "View Prompt" rule. Batch 2, reshaped: keep one copy of the navigation code and inline it into every lesson, with the navigation test as the contract; each lesson keeps its own look.
- [ ] **Navigation gaps listed in the test as known**: Employee Accountability's announcer omits "Slide X of Y"; the builder template's collapse button has no words. Not fixed: captions switch off on every slide change; focus drops to the page on a slide change (NAV-03 asks for that blur).
- [ ] **BeSpoke review, not started**: F14 look strip shows 8 of 12; F15 stage 1 accepts empty fields; F16 Option B cannot be removed; F17 See every setting opens out of sight; F18 to F20 wording, the team guide's code-versus-link contradiction, the Original wizard link; F21 small text, faint borders, load size. Britt's calls: D2 drop "Original wizard" from the teacher menu; D3 show the looks before the code. Known trade-off in F11: the toolbar still needs two rows for text at 1366 wide.
- [ ] **Do not delete `bespoke-drafts` after a real team has saved**: an open that finds no saved file resets the browser design to the presets.
- [ ] Local `main` holds an unpushed memory trim (`a6e52e2`) that conflicts with `origin/main`'s own trim. Britt's call: drop it or redo it.
- [ ] **Showcase Level 1** merged (#73). Britt's calls still open: the Problem Solving closing slide lost its photo; Communicating with the Public labels changed from a handwriting font to Work Sans; the NAV-14 heading uses a colon, unlike the other 87.
- [ ] **Showcase Level 2 (room-size text, TYP-06)** merged. Open: `SPOKES Builder/template.html` has none of it, and TYP-06 says 13px and "in `theme-override`" where the decks use 12px. How it works, limits and the checker conflict: `.claude/MEMORY-archive.md`, "Room-size text notes".
- [ ] **SPOKES handouts** (Britt 2026-11-10): remake off-brand documents. Her calls: student handouts first; third-party copyrighted text gets SPOKES-written versions. Pages in `handout-src/`; `handouts.json` maps each to its linked PDF; `node scripts/build-handouts.mjs` prints them in Britt's Terminal. TM 6, EA 5, IS 2, PS 6, CA 7 done; CwP: 22 handouts + packet.js packet, links repointed; Binder button opens Binder Project (Britt). IS `Instructor_Notes.pdf` has a private SharePoint link (flagged).
- [ ] **Showcase Level 3 (covers, closings, one drawing per lesson)** merged for all six. Pattern and Britt's calls: `.claude/MEMORY-archive.md`, "Cover and closing drawing notes". Not reviewed then: Round 2, Money Management Part 2.
- [ ] **Cushion Challenge on `main`** (pushed 2026-11-09 as `f76bf5e`, bypassing the required `quality` check). Browser test passed in Britt's Terminal 2026-11-09 (Chrome blocks .vtt on file://; the test ignores only that). `quality` green on `80fc9bc` and `6d57ab8`; Pages deployed (one transient Pages failure on `80fc9bc`, gone on the next run). Left: a VoiceOver pass in Safari.
- [ ] Cushion Challenge follow-ups: lesson plan Payday to Month labels; jar plus split deposit; short segment version; deferred minors in the branch ledger (Back arrow read aloud, pick change not announced, stale CSS comments).
- [ ] **Hosted checks** (Britt, Mac and phone): save on one device and open on the other; the view link shows View only and changes nothing; Leave session forgets the code. Record results in a dated verification note. Include the saved-design card (#72) and the Send changes in #76 and #77, which have never run hosted.
- [ ] BeSpoke browser tests, teardown race: on 2026-11-09 `test-bespoke-code-first.mjs` crashed `quality.sh` with "route.fulfill: Fetch response has been disposed" (a context closing under a proxied request). All seven catch-all proxies now go through `scripts/bespoke-test-proxy.mjs` (unit test `test-bespoke-test-proxy.mjs`, in `quality.sh`). The seven edited tests have not run in a browser since the change: confirm on Britt's next `quality.sh`. `test-bespoke-send-wait.mjs` also flaked in CI setup with goto and session-revision timeouts (four times by 2026-11-06); those are untouched.
- [ ] **Clear test saves** after the hosted checks: delete branch `bespoke-drafts` (head `b8e29b5` on 2026-11-04).
- [ ] **Auto-merge off** (Britt, GitHub repo Settings > General > Pull Requests > untick Allow auto-merge).
- [ ] **Rate limit**: run a burst of about 130 wrong-code POSTs inside one minute from Britt's Terminal and confirm a 429.
- [ ] **Money Management BeSpoke pilot** with a beginner spokesperson: open, edit, save, reopen, send. Real Teams/tenant behaviour never exercised. Watch the brief suggestions in `bespoke/brief.js` (Claude's judgement, not teacher-tested).
- [ ] **Teacher announcement email**: send after the hosted checks pass.
- [ ] **Service token** (`BESPOKE_GITHUB_TOKEN`) expires 2026-12-21. Britt replaces it with one set to No expiration (`docs/bespoke/auto-handoff-setup.md`, "Configure the service"), keeps `BESPOKE_DRAFT_KEY` and the code tables, deploys, then checks Open and Save. Team codes are not affected and never expire.
- [ ] Security review LOW items, Britt's call: a site-wide rate cap (about 300 a minute), refusing iCloud paths for the private folder, temp-then-rename writes in `--reissue`. Reviewer advised against a wrong-code lockout.
- [ ] **Design system (PR 2)**: copy `spokes-design-system/` from the main checkout into a worktree off `main`; drop theme packages, the four extra colors, frosted glass, emoji and Google Fonts links (self-host from `fonts/`); official logo bytes; add a `quality.sh` check. The untracked copy in the main checkout must go before that checkout pulls PR 2.
- [ ] **BeSpoke textures (PR 3)**: put the six background textures back beside Color block, Edge rail and Frame. Gradient-fill cards and `split-panel` dividers stay blocked for contrast.
- [ ] Open design standard deferred minors (2026-10-22 and 2026-10-23 reviews): logo checks miss `transform: scale`, HTML width/height, `clamp()`/`calc()`, `aspect-ratio`, `inline-size`, `border-radius`, CSS nesting and uppercase `IMG`; `+`/`~` rules always match; "logo" is a substring class match; `validate-lesson.py` is 1391 lines.
- [ ] **Benefits Cliff factory run** (branch `factory/benefits-cliff`, not pushed): needs a theme design, PDF handouts and the final source files.
- [ ] BeSpoke follow-ups from #59 (listed in that PR body). Largest: the drawer should overlay the slide below about 900px; apply toast over the pills; drawer wording.
- [ ] BeSpoke manual checks never done: 1101-1439px, tablet and phone widths, `BESPOKE_BROWSER=webkit` runs. Tablet and phone keep the old stacked layout; Guide me on a phone needs a scroll. Britt's call whether to redesign.
- [ ] `scripts/test-cushion-browser.mjs` is the only test not in `quality.sh`.
- [ ] Minor findings from the #42 review: Text boxes scope names the title bar when it is off; Divider picker lists Supporting text twice; element picker disabled in view-only sessions; focus order with More options open; one history entry per arrow key in a closed select on Windows.
- [ ] Preview width: at 1440px the Across and Balanced grid box layouts render the same. Britt's call.
- [ ] Per-box styling is parked on branch `codex/bespoke-direct-editor` (changes the saved format; Load latest can discard edits). Revisit only if teams ask.
- [ ] **Print slides**: sample-PDF approval and the teacher's paper check not recorded. After any lesson edit run `node scripts/capture-print-slides.mjs <lesson-folder>`. Britt's call: Interview Skills slide 31 and Time Management slide 30 accordions print model answers in the Student workbook. Deferred minors are in the 2026-10-09 review.
- [ ] **Offline lessons package** (#52 merged): Britt picks the download location and tries the zip on a Windows laptop.
- [ ] Intro animation: the Transportation tag sits on the Wants box edge from 0:27 to 0:33 while the narration says "able to get to work" (team fix in the design file). Master is -14.2 LUFS, the gate's lower edge. Narrator voice settings never listening-tested.
- [ ] **Publisher site is behind** (stuck at `fb9e202`, August 17). Britt decides whether BeSpoke belongs on the public site. Two live Pages sites; canonical URL undecided. Teams use `doclegg05.github.io`.
- [ ] Cleanup, Britt's call: remote branch `claude/bespoke-minimalist-slide-ui-33bd9c`, local `preserve/bespoke-canvas-shell`, its worktree, `claude/slide-builder-design-model`.
- [ ] **13 content findings from the 09-22 review**: confirm with Britt whether resolved or accepted. Not software work; do not silently rewrite.
- [ ] Library textures are 3 to 8% opacity; Quiet Center's short rule stretches to 120px; Split Hero's gold subtitle is low-contrast over blue (also in Interview Skills).
- [ ] Released lessons keep their own button CSS (white on `--accent`), so the library contrast fix does not reach them. Britt's call whether to patch.
- [ ] Expected WARNs: interview-skills CMP-01/02 and NAV-11/12, employee-accountability NAV-11; EA announcer omits "Slide X of Y".
- [ ] Dashboard: **do not re-propose unifying card art**. Open: grouping for 18 modules needs a registry field (Britt's call); ragged 4+2 last row above 1501px. Six rejected `Dashboard-*.html` prototypes and three fonts only they use are still committed; ask Britt again before deleting.
- [ ] Registry `slides`/`videos` fields: regenerate when decks change; `FALLBACK_LESSONS` in Dashboard.html must stay in sync (`check-registry-sync.py`).
- [ ] Critique items deliberately not actioned (locked nav engine and base CSS); parked design questions: WIPPEA badges, iceberg visual, chapter theming.
- [ ] Housekeeping: PDF generators are Windows-only with dead code; about 9.5 MB unreferenced images in communicating-with-the-public; about 350 MB of committed videos (consider LFS); governance doc overlap (Project Plan, Master Action Plan, Agent Execution Spec, Runbook, `conductor/`).

## Key Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-12-01 | The sidebar starts open, and a "Hide menu" button and tooltip say it can be hidden (NAV-16) | Britt: an instructor who never finds the corner button would never see the menu if it started closed |
| 2026-12-01 | No look-alike template. Colors, logo and readability are fixed; share code for behaviour only | Britt: a repeatable template gets monotonous across 18 or 19 lessons |
| 2026-12-01 | Team codes and the service token last until Britt turns them off | Britt does not want to hand out access again every few months |
| 2026-12-01 | PageDown and PageUp always move the deck; a video keeps Space; arrows seek only while a video is part way through | The remote went dead after a click on a video or tab, and Space on a video jumped a slide |
| 2026-12-01 | The Dashboard's "Open Bespoke" button stays as it is | Britt: it is a small button that might otherwise be missed |
| 2026-11-18 | Send to Britt saves first, then sends; a save that fails stops the send | A note typed just before Send was refused, and a click during an autosave did nothing |
| 2026-11-12 | Slide text floor drops from 14px to 12px, and the fit check adds a 1024x768 screen with the sidebar open | Sol's review found five slides overflowing on 4:3 projectors; 12px still reads at the back of a room and fits them |
| 2026-11-12 | Forceful anger style teaches "be firm without threats" instead of "best used when" | Sol's review: the old card read as approval of intimidation; slide wording unchanged |

Rows from 2026-11-10 and earlier are in `.claude/MEMORY-archive.md`.

## Architecture Notes
- TWO GitHub repos, one history: publisher (`SPOKES-Skills/Employability-Skills-Curriculum`) is the public home + Pages site; origin (`doclegg05/...`) is the dev repo and the one that moves. Publisher carries no unique commits — catching up is `git push publisher main:main`. Both public; dev repo ALSO serves Pages.
- **BeSpoke**: v2 builder in `bespoke/` (`index.html`, `builder-app.mjs`, `builder-model.mjs`, `builder-catalog.json`, Guide me in `bespoke/guide/`; old wizard at `legacy.html`; GitHub Pages `/bespoke/`); service in `netlify/functions/bespoke-handoff.mjs` (site `spokes-bespoke`, publishes only `netlify/site`). Drafts encrypted on the `bespoke-drafts` branch; separate encryption key survives GitHub token rotation. Send → Spoke Signals Action (`.github/workflows/spoke-signals.yml`) → draft PR with selection, generated CSS, build contract. Proposals are PUBLIC (public repo); UI discloses this.
- **BeSpoke canvas shell** (2026-10-09): `bespoke/canvas.css` (loaded last), `canvas-shell.mjs` (Send moves between the bar and menu by stage), `canvas-toolbar.mjs` (pure placement and quick-control rules), `canvas-controls.mjs` (segmented control and color well over the native selects, which stay the source of truth). The floating toolbar and drawer apply at 1101px and wider; below that the stacked layout is unchanged. Stages live in `STEPS` (`team`, `start`, `slides`, `review`); use `onStage(id)`, never a numeric index. Tests: `scripts/test-bespoke-canvas-toolbar.mjs`, `scripts/test-bespoke-canvas-shell.mjs`; header actions other than Save, Undo and Redo sit in the menu, so tests use `clickMenuItem` and `openMoreMenu` from `scripts/bespoke-test-navigation.mjs`.
- Merging to `main` publishes BeSpoke: GitHub Pages builds from `main` (`/`). The Netlify service is separate and only changes when Britt deploys it.
- Verify a commit without disturbing a working tree: add a detached `git worktree`, symlink `node_modules`, and run `scripts/quality.sh` there. Running tests while editing the same tree contaminates the run.
- Claude cannot merge PRs here (the permission check blocks `gh pr merge`); Britt merges. Detail in Claude's private auto-memory (`britt-merges-pull-requests`).
- BeSpoke catalog/library: `SPOKES Builder/bespoke-library-catalog.json`, `theme-library.css`, `theme-options.json`; schema generated by `scripts/generate-selection-schema.py` (`--check` in CI). Builder procedure: `docs/bespoke/builder-handoff.md`; admin/provisioning: `docs/bespoke/auto-handoff-setup.md`.
- BeSpoke service deploys are staged by Claude and run by Britt (Netlify CLI). The site ID, command and post-deploy checks live in Claude's private auto-memory (`bespoke-netlify-deploy`). The service bundles the schema, so deploy it before merging any schema change. A changed Netlify env value (for example `BESPOKE_TEAM_KEYS`) reaches the function only on a new deploy; check an old code gets 403 afterward (detail in the same auto-memory file).
- Secrets: GitHub token in macOS Keychain + Netlify env; private team links/provisioning files live outside the repo. Never commit or log them.
- CI: `.github/workflows/quality.yml` runs `scripts/quality.sh`; gitleaks configured (`.gitleaks.toml`).
- All fonts are self-hosted in `fonts/` (Dashboard + all six decks, latin subsets). No external origins in shipped pages. TYP-05 enforces this.
- SPOKES-STANDARD.md is the single source of truth; validator scripts/validate-lesson.py enforces it via PostToolUse hook (scripts/hooks/validate-lesson-hook.sh).
- Navigation code: the key handler, swipe guard, tab-click blur and sidebar cue are one identical block in all six decks and the template (2026-12-01), proved by `scripts/test-lesson-navigation.mjs`. `showSlide`, `buildSidebar` and the tab and accordion functions still differ per deck; a fix to those must be made in each file until the code is kept in one place.
- Dashboard.html fetches lesson-registry.json with a hardcoded FALLBACK_LESSONS array for file:// use — keep both in sync when editing the registry.
- **Logo rules** (2026-10-22): `scripts/validate-lesson.py` imports `scripts/css_select.py` to match CSS rules against parsed elements and their ancestors (classes added by `classList` count as present). Filters and blend modes are also checked on the logo's ancestors. Logo tests live in `scripts/test_validator_logo.py`; `quality.sh` runs `test_validator*.py`.

- **Lesson edits reach BeSpoke.** `bespoke/lesson-fingerprints.json` records each released lesson's checksum and measured design (title layout, colors, fonts, cards), and `scripts/test-bespoke-similarity.mjs` pins some of those values. Any lesson edit needs the fingerprints regenerated, and a design-level edit can change what BeSpoke compares teams against. A title counts as split only while both panels are 25 to 75% wide (`scripts/generate-lesson-fingerprints.mjs:107`).

## Known Issues
- `bespoke/builder-app.mjs` is 2,304 lines, over the 800-line guide. A split order is in the 2026-12-01 review, section 3.
- The canvas shell was verified on Chromium only. Safari's engine and the 1101-1439px range have not been looked at by a person.
- GitHub Pages runs Jekyll, so Liquid parses every `.md` file. A doc quoting `{{` breaks the whole Pages build, and nothing in `quality.sh` catches it. PR #38 excludes `docs/superpowers/`; other `.md` paths are still exposed.
- UNVERIFIED: Chrome may block `<track>` caption files over file:// (per-file opaque origins). Captions confirmed fine over http. Spot-check before promising captions on the double-click path.
- Two live Pages sites (publisher + dev repo), and they have diverged (publisher 46 commits behind as of 2026-09-23).
- a11y ratchet in quality.sh permits existing baseline violations — green gate is not a clean accessibility bill of health. Verification record flags lesson readability scores "below grade 8" as a caveat (wording ambiguous; check `readability-gate.mjs` output before citing).
- Not exercised anywhere: real Teams meetings, tenant permissions, OneDrive sync conflicts, every caption vs audio, every PDF page, every style combination.
