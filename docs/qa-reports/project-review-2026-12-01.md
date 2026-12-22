# Project review, December 1, 2026

Reviewed at commit `1277fb3` on `main`. Nothing in the repo was changed except this file and `.claude/MEMORY.md`.

## The short version

The six lessons look good. I captured all 202 slides at 1280x720 and no text is cut off or overflowing. The problems worth your time are elsewhere.

1. **Two keyboard bugs in the released lessons will show up in a classroom.** Press Space to pause a video and the deck jumps to the next slide. Click a tab or a video, and the presenter remote stops working until someone clicks somewhere else.
2. **Lesson 7 cannot be built in a repeatable way today.** The builder template is well behind the six released decks, and the scripts that apply and check a team's BeSpoke design do not work for the current design format.
3. **The BeSpoke service token expires about December 20.** Separately, any GitHub account can open a draft pull request in the repo by filing an issue with the right title.
4. **A green quality check does not mean navigation works.** I broke five navigation behaviours in a copy of the template and the validator still printed `71 PASS`.
5. **The README tells a new reader that BeSpoke v2 is local-only and Send is disabled.** It has been live since October 30.

## How this was checked

Five read-only reviewers each took one area: lesson code, BeSpoke code, service security, tooling and tests, docs and the Round 2 build path. I did the design review myself from screenshots, then re-tested the reviewers' most serious claims.

| Claim | How I checked it |
|---|---|
| Space on a video changes the slide | Real mouse click and key press in Chromium, all five decks with video |
| Remote dead after clicking a tab | Same method, four of five decks with tabs |
| Fast double press loses a slide | Reproduced only when both presses land in the same instant |
| Text arrives late under reduced motion | Measured per slide at 100 ms to 3.5 s |
| Text sizes, sidebar width | Measured in the browser at two screen sizes |
| Recover previous draft saves over the team's design | Traced in the code, not run in a browser |
| Issue trigger, gate skip, validator word match, README, TYP-06 | Read the cited lines |

Everything else below is a reviewer's finding that I did not repeat. Each one says how the reviewer got it.

## 1. Released lessons

### Bugs a class would hit

| Problem | Decks | Evidence | Fix |
|---|---|---|---|
| Space on a focused video moves to the next slide. PageDown then does nothing. | TM, IS, CwP, CA, PS and the template | I clicked each video and pressed Space. TM 9 to 10, IS 15 to 16, CwP 6 to 7, CA 2 to 3, PS 2 to 3. | Inside a video, leave Space and arrows to the player. Let PageDown and PageUp through. |
| After a mouse click on a tab, PageDown is dead and the arrows change tabs. | IS 30, EA 19, CwP 17, CA 15 | Clicked a tab, pressed PageDown, slide did not move. Problem Solving already has the fix at `index.html:4567`. | Copy the Problem Solving fix to the other four. |
| With "reduce motion" on, text appears late. | All six and the template | The rule shortens each animation but keeps its delay. Controlling Anger's cover hides the Lesson Plan and Teacher's Guide buttons for 1 to 2 seconds. Time Management's cover takes 3.5 seconds. | Add `animation-delay: 0s !important` to the reduced-motion rule. |
| Two presses in the same instant advance one slide. | CwP, CA, PS | At a 0 ms gap, 1 to 2. At 40 ms it was fine on this Mac. A slow machine widens the gap. | Set the slide index before the transition starts, as TM, IS and EA do. |
| Flip cards need two taps on a touchscreen. | TM 20, EA 17 | Reviewer ran it. Hover flips, then the tap flips back. | Remove the hover listeners. |
| A swipe fires during a vertical scroll and on the video scrubber. | All six and the template | Reviewer ran synthetic touches. No file reads the vertical distance. | Require the sideways move to be twice the vertical one. Ignore touches that start on a video or tab list. |
| Carousel arrows move two steps. | EA | Reviewer ran it. Two handlers both act. | Check `defaultPrevented` in the carousel handler. |
| The print dialog says it is modal but arrow keys still move the deck behind it. | All six | Reviewer ran it on TM and EA. | Use `dialog.showModal()`. |
| Captions turn off on every slide change, and the CC button lights up even when no cues loaded. | Five decks | Reviewer read the code. | Keep one captions setting for the deck. |

All of these come from the same cause, covered in "Seven copies of the engine" below.

### Design

Each deck has its own identity and holds it from cover to closing. Text size follows the screen: the root is 15.1px at 1280x720 and 22.7px at 1920x1080, so the smallest slide text is 12.8px and 19.3px. On a full HD projector nothing is small.

What I would change, in order:

1. **The sidebar is open by default and takes a fifth of the slide.** It is 265 of 1280 pixels wide, and its smallest text is 9px at that size. The class reads the lesson through the other 79%. I would start it closed and keep it one key away. This changes standard behaviour, so it is your call.
2. **The "to navigate" hint sits at the bottom of all 202 slides.** It helps once. Fade it after the first key press of a session.
3. **Five Time Management slides are pictures of text.** `smarter-goals`, `flowchart`, `age-chores`, `procrastination-cycle` and `seven-ways-say-no`. A screen reader gets nothing from them and they blur when projected. Slide 18 carries another website's name in the picture. You already decided that handouts get SPOKES-written versions of third-party text. The same rule fits here.
4. **Some slides are dense at 1280x720.** Half of Interview Skills' slide text is under 16px at that size, and four of its slides hold a paragraph under 14px. Problem Solving is at 43%. If rooms project at 1280x720 or 1024x768, split Interview Skills 18, 22 and 23, Communicating with the Public 20 and Problem Solving 17.
5. **Picture styles are mixed inside a deck.** Problem Solving slide 8 puts a word-cloud photo, a 3D render, a cartoon and a trophy side by side. This is lower priority, and I am not re-proposing the Dashboard card art.

### Seven copies of the engine

The six decks and the template each carry their own copy of the navigation code. A reviewer compared them: `showSlide` and `buildSidebar` exist in seven different versions across seven files, and the keyboard handler in five. Problem Solving got the tab fix and the other four decks did not, because a fix has to be made by hand in each file.

Keep one copy of the engine and base CSS in an `engine/` folder. Each `index.html` holds them inline between start and end markers. A script rewrites the marked regions, and its `--check` mode fails the quality gate when a deck drifts. The shipped file stays self-contained, so `file://` and the offline package keep working.

The first step changes no lesson. Write one browser test of what the engine must do: keys, video, tabs, resume after reload, the announcer. Run it against all six decks and the template with today's failures listed as expected. Then fix the template, then the decks.

## 2. Round 2 readiness

| Step | Works today for a current design? |
|---|---|
| Team designs, saves and sends in BeSpoke | Passed once on October 30. Not rerun since #76 and #77 changed Send. |
| Draft pull request opens | Yes |
| Register the design in a lesson | No. `bespoke-apply-selection.py` rejects the current format. |
| Start a lesson from the template | No script. Copy and paste. |
| Check the built lesson against the saved design | No. `bespoke-check-design.py` wants slide markup the template does not have, and it fails as soon as the room-size text block is added. |
| Room-size text and fit check | The fit check skips any lesson that lacks its marker. |

The template is the larger gap. Compared with Controlling Anger it has no room-size text rule, so its text renders about 70% as large at 1920x1080. It has no `--fit` rule, no cover or closing drawing, no tabs, accordion, quiz or captions toggle, and 51 fixed pixel sizes where the deck has none. It also lacks two key-handling guards that all six decks have.

Before lesson 7, in order:

1. Renew the service token, then rerun hosted Save, Open and Send. Small.
2. Decide the build contract for current designs: where the room-size block lives, how slides carry the hooks the checker wants, and how a design changes after the Coordinator edits it. Medium.
3. Bring the template up to the released decks, on the shared engine. Medium to large.
4. Write the script that starts and registers a lesson. Medium.
5. One map from lesson id to folder name. BeSpoke's `professionalism-and-diversity` matches no folder. Small.
6. Finish Money Management content. Large, and no tooling shortens it.

March 2027 depends on 1, 2, 3, 4 and 6.

## 3. BeSpoke

### Code

- **Recover previous draft can save over the team's design without asking.** After the reload, the recovered draft counts as unsaved work and `saveAheadWork` sends it at once. The replaced version stays in Previous versions, so nothing is lost for good. Store the recovered draft with autosave paused, as history restore and Open backup already do.
- **A lost save reply followed by one more edit shows "Someone saved a newer shared version".** The newer version is the team's own. The reviewer reproduced it against the real service handler.
- **A team link pasted into a tab that already shows BeSpoke is ignored.** The code stays in the address bar during the screen share, and autosave stops with no message.
- **The color well drops keyboard focus** after a pick, and Tab leaves it open.
- **Every change rebuilds the closed drawer and writes the draft twice.** The reviewer measured 13 to 17 ms for the hidden part against 4 ms for the visible preview.
- **Four live regions speak on one change.**
- **With browser storage blocked, Send never confirms** and autosave turns off.

No team-entered text reaches the page unescaped. Autosave during open, save during send and two tabs all hold up.

**45% of `bespoke/` is the old wizard.** `app.js`, `styles.css`, `brief.js` and `legacy.html` come to 5,489 lines, loaded only by `legacy.html`. One menu link reaches it. That link is your open decision D2.

`builder-app.mjs` should split in this order, each step safe alone: selection validation, share links, the service client, draft storage, notices, undo history, drawer panels, the review summary, team sync. The "is this reply still current" check is written six times with different rules.

### Design

From screenshots at 1366x768, the size of a common teacher laptop:

- **On Make it yours, the slide gets about 700 by 460 pixels.** That is under a third of the screen for the one thing the team came to look at. The top bar, heading row, toolbar and notice take the first 295 pixels.
- **The Editing menu has a crimson outline that reads as an error.**
- **On Pick a look, the chosen look is hard to spot** and its name appears nowhere beside the big preview. The four other slide types are 120 pixels wide and unreadable.
- **The first stage keeps a gold ring and dot on every stage** with nothing to say why.

### Service security

No critical findings. The code check, the encryption, the file writes and the workflow's handling of the payload all held up to a line-by-line read.

- **The issue trigger skips the team codes.** `spoke-signals.yml` runs on any new issue whose title contains `[Spoke Signal]`, and the receipt check returns early when no receipt is given. A stranger can open draft pull requests that name any team. Delete the trigger, or allow only owners and collaborators.
- **The service token can write `main` if `main` is unprotected.** Not checkable from here. Require pull requests on `main` with no bypass for the token's account.
- **The only brake on code guessing is a rate limit nobody has seen fire.** Still open from November.
- Smaller: any website may call the service, actions are pinned by tag, gitleaks is downloaded without a checksum, `quality.yml` declares no permissions, and the team code sits in browser storage with no expiry.

## 4. Quality gate and tests

- **The validator checks for words.** NAV-04 passes when the word "announcer" appears in any script (`validate-lesson.py:939`). A reviewer disabled the announcer, resume, swipe direction, video pause and focus release in a copy of the template, and the output did not change.
- **48 of 74 validator rules have no test that makes them fail.** The reviewer turned 39 results to PASS by hand and the validator's tests still passed.
- **A local run with no `node_modules` skips 37 browser steps and still prints "all checks passed"** (`quality.sh:118`, `145`, `148`).
- **The gate stops at the first failing file.** The known flaky test is eighth, so its failure hides every later step.
- **Five behaviours of the service have no test**, including the header that lets the page call it. Losing that header stops Save, Open and Send for every team.
- **axe looks at 6 of 202 slides and never at the Dashboard.**
- **The readability step cannot fail.**
- CI runs Node 20. The service runs Node 22.

The cheapest large gain is `node --test`. The reviewer ran all 31 non-browser test files, 338 tests, in 4.2 seconds in one call. That gives a per-file summary, a full run after a failure, timeouts and automatic pickup of new files for about an hour of work.

## 5. Docs and repo

- `README.md:21-23` says the v2 builder is local-only and Send is disabled.
- `SPOKES-STANDARD.md:135` gives the text floor as 13px. All six decks use 12px, per your November 12 decision.
- The Execution Spec requires a "View Prompt" panel on every interaction card. No lesson and no template has one.
- `build-process.md:96` tells the builder to add Google Fonts links. The standard prohibits them.
- Three files give three different orders of precedence. `conductor/` contradicts all of them and still says three lessons are complete.
- About 75 MB of tracked files are referenced by nothing: four `.pptx` files at 47 MB, 61 lesson images at 15 MB, one 10 MB image, six `.wdp` files, the six rejected Dashboard prototypes and their three fonts.
- Three published Markdown files contain double curly braces, which Jekyll reads as template code. Since no page links to rendered Markdown, a `.nojekyll` file would remove the whole problem.

## 6. Dashboard and Cushion Challenge

- At 1920x1080 the cards sit four and two, and the bottom third of the screen is empty. Both are known.
- **"Open Bespoke" is the brightest button on the page.** It serves six teams with codes, on a page meant for instructors, learners and funders. It also spells the name differently from the tool.
- Controlling Anger's card has a gold button over a crimson rule. Every other card matches.
- In the Cushion Challenge at 1280x720, the header takes the first 300 pixels and the video runs off the bottom of the screen in class mode.

## Recommended order

**Batch 1, small and needing no design decision.**
- Renew the token and rerun the hosted checks.
- Remove the issue trigger.
- Write the engine test, then fix video keys, the tab fix, the reduced-motion delay and flip-card hover in all six decks.
- Pause autosave on a recovered draft.
- Fix the README.
- Make a skipped browser step fail the gate.

**Batch 2, before lesson 7.** The build contract, the shared engine, the template, the start-a-lesson script, the id map.

**Batch 3, design.** Sidebar default, the navigation hint, the five text pictures, the dense slides, more room for the slide in BeSpoke.

**Batch 4, cleanup.** The old wizard, the prototypes, the 75 MB, `conductor/`, the stale docs.

## Decisions for Britt

1. Sidebar closed by default when a lesson opens?
2. Rebuild the five Time Management text pictures as SPOKES-made slides?
3. Drop the old wizard (D2)? It removes 45% of BeSpoke's code.
4. `.nojekyll`, or keep Jekyll and add a check?
5. Delete the 75 MB of unreferenced files? Three of the `.pptx` files sit in `Teacher-Resources/` and may be meant for teachers.
6. Strike the "View Prompt" rule, or build it?
7. Where should the BeSpoke link on the Dashboard live?

## Not checked by anyone

- The hosted service, Netlify settings and GitHub branch protection.
- Captions and fonts under real `file://`. Reviewers used `localhost`.
- A real presenter remote, a real touchscreen, Safari, Firefox, an old classroom machine and a screen reader.
- The Jekyll build of the three files with braces.
- The browser tests and the full gate. Chromium does launch in this sandbox with extra flags, which is how the screenshots were taken.

## Follow-up, same day

Britt read the review and gave direction. This section records her decisions, what was changed on branch `t3/full-codebase-design-review`, and what is still hers to decide.

### Decisions (Britt, December 1, 2026)

1. **The sidebar stays open when a lesson starts.** The lesson must also say that it can be hidden. This replaces decision 1 above.
2. **No look-alike template.** The colors, the logo and readability are fixed. Everything else should differ from lesson to lesson, across the 18 or 19 lessons planned. Shared code is welcome only where it is behaviour, such as keys and the sidebar's workings.
3. **Team codes and the service token last until Britt turns them off.** No renewals every few months.
4. **The "Open Bespoke" button on the Dashboard stays as it is.**

### Changed

| Area | Change | Proof |
|---|---|---|
| Six lessons and the template | One key handler, the same in each: Space on a video stays with the player, the remote always moves the deck, a mouse click on a tab hands the keyboard back, keys stop while the print dialog is open | `scripts/test-lesson-navigation.mjs`: 61 failures before, 115 passes and 0 failures after |
| Six lessons and the template | Reduced motion shows all text at once. A swipe must be sideways and not start on a video. Flip cards turn on a click, not on hover. Three presses in one instant count as three. The Employee Accountability carousel moves one step. | Same test |
| Six lessons | A "Hide menu" button under the lesson title, and "Hide menu" or "Show menu" as the corner button's tooltip | Same test, plus a screenshot of each deck |
| `SPOKES-STANDARD.md` | NAV-09, NAV-10, NAV-14 and RDM-01 rewritten to match. NAV-15 and NAV-16 added. TYP-06 now says 12px. | |
| Quality gate | The navigation test runs in the gate. A run that skips the browser checks now fails unless `QUALITY_ALLOW_SKIP=1` is set. | |
| Send workflow | The issue trigger is gone. Only the service, or a person with write access, can start it. A test fails if the trigger returns. | `scripts/test-bespoke-workflow-trigger.mjs` |
| Service tests | Five behaviours that had no test now have one, including the header that lets the page call the service | Each new check was seen to fail with its behaviour removed |
| BeSpoke | Recover previous draft keeps the recovered design in the browser until the team chooses Save for the team | Unit test and a browser scenario, both seen failing first |
| Docs | The README and the builder handoff say BeSpoke v2 is live. The setup guide says how to make the token non-expiring and how to turn codes off after a round. | |

Print pictures were retaken. Only the six manifests changed, so the slides themselves look the same as before. The BeSpoke fingerprints changed in their checksums only.

Two navigation gaps remain, listed in the test as known:

- Employee Accountability's announcer reads the slide title without "Slide X of Y".
- The builder template has its own collapse button with no words on it.

### Codes and tokens

Team codes never expired. A code works until it is replaced. The thing with an end date is one GitHub token that the service uses, which teams never see. GitHub allows a token for a personally owned repository to be set to "No expiration". Replacing the token changes nothing for the teams. When a round ends, `--reissue all` plus a deploy turns that round's codes off, and the six new codes wait for the next round. Both are now written up in `docs/bespoke/auto-handoff-setup.md`.

### Is BeSpoke ready to announce?

- Send is on for a hosted team. It is hidden only on a local preview, and it stays disabled until the team ticks the Coordinator note. The spokesperson's name is required.
- The Netlify service needs no new deploy. Its files have not changed since the deploy made for pull request 70.
- Merging this branch publishes the page changes, because GitHub Pages serves `main`.
- Still to do, in this order: replace the token, run one hosted Save, Open and Send from a real team code, then send the teacher email. The Send changes in pull requests 68, 76 and 77 have never run against the hosted service.

### The five Time Management pictures

| Slide | Picture | Whose | Text size at 1280x720 | Verdict |
|---|---|---|---|---|
| 13 | SMARTER goals table | Carries "graphic created by @Purplebelljet" | About 12px | Rebuild as a real table |
| 14 | Priorities flowchart | SPOKES-made | About 6px inside the boxes | Fine on rights. Rebuild when convenient. |
| 18 | Age-appropriate chores | Carries "thecraftingchicks.com" | About 9px, in a handwriting font | Rebuild with SPOKES wording |
| 23 | Procrastination cycle | Source not recorded | Large | Redraw as a simple loop |
| 27 | 7 ways to say no | Carries "socialmediabutterflyblog.com" | About 8px | Rebuild as a list |

It is an issue on three counts. Three pictures name another creator, and a credit is not permission to republish. On slides 13, 18 and 27 the picture is the content, and its alt text names the topic without giving the content, so a screen reader user gets none of it. And the text on 14, 18 and 27 is too small to read from the back of a room. Rebuilding four of them as real text is about half a day, plus new print pictures. Nothing was changed, because the wording of the replacements is Britt's call.

### BeSpoke, Make it yours

Measured on the local preview. The slide's share of the screen:

| Screen | Slide | Share |
|---|---|---|
| 1280x720 | 614 by 402 | 27% |
| 1366x768 | 687 by 450 | 29% |
| 1536x864 | 834 by 546 | 34% |
| 1920x1080 | 1164 by 762 | 43% |

The slide always starts 302 pixels down, so it is the height that limits it. About 260 pixels sit empty on each side of it.

Two ways to give it room:

- **Tighten the top.** Move Present, Try another version and Continue to Send into the top bar, drop the "Your design" line, and show the "also changes the Divider" note over the bottom edge of the slide in place of a row of its own. That frees about 140 pixels. At 1366x768 the slide becomes about 900 by 590, or 51% of the screen.
- **Move the controls to the side.** Stack the Editing controls in the empty column on the right. The slide gets the full height and becomes about 890 by 580 at 1366x768, or 49%. This is a larger change to how the stage works.

The first is the smaller change and gives the same gain. Neither was built.

### The plan, revised

- **Batch 1 is done** on this branch, apart from the token and the hosted check, which only Britt can do.
- **Batch 2 changes shape.** It is no longer "bring the template up to the released decks". It is: keep one copy of the navigation code and inline it into every lesson, with the navigation test as the contract, so a fix reaches all 18 lessons at once. Each lesson keeps its own design. The other items stand: decide how a current BeSpoke design is applied and checked, and one map from lesson id to folder.
- **Batch 3, design:** the five pictures, the BeSpoke stage, the dense slides, and fading the "to navigate" hint.
- **Batch 4, cleanup,** is unchanged. The old wizard now also holds a builder-only "Open prepared GitHub issue" button that no longer does anything, which is one more reason to settle decision 3.
