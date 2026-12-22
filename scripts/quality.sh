#!/usr/bin/env bash
# The quality gate for this repo. CI runs this and fails the build when it
# exits non-zero; run it locally before sharing anything.
set -euo pipefail

cd "$(dirname "$0")/.."

# A run that skips the browser checks proves little, so it fails unless the
# caller sets QUALITY_ALLOW_SKIP=1 to say the partial run is meant.
SKIPPED=""
skip_browser() {
  echo "$1 SKIPPED: harness deps not installed (npm ci && npx playwright install chromium to enable)"
  SKIPPED="yes"
}

echo "==> SPOKES validator: all lesson decks"
for lesson in lesson-*/index.html; do
  echo "--- $lesson"
  python3 scripts/validate-lesson.py "$lesson"
done

echo "==> SPOKES validator: canonical builder template"
python3 scripts/validate-lesson.py "SPOKES Builder/template.html"

echo "==> validator test suite"
python3 -m unittest discover -s scripts -p 'test_validator*.py' -v
python3 -m unittest discover -s scripts -p 'test_lesson_px_to_rem.py' -v

echo "==> offline lessons package builder"
python3 -m unittest discover -s scripts -p 'test_offline_package.py' -v

echo "==> registry / dashboard fallback sync"
python3 scripts/check-registry-sync.py

echo "==> print slides pictures current"
node scripts/capture-print-slides.mjs --check

echo "==> bespoke selection schema (generate --check + fixtures + submissions)"
python3 scripts/generate-selection-schema.py --check
node scripts/generate-selection-v2-schema.mjs --check
node scripts/build-bespoke-presets.mjs --check
node scripts/test-bespoke-builder-model.mjs
node scripts/test-bespoke-role-model.mjs
node scripts/test-bespoke-role-contracts.mjs
node scripts/test-bespoke-similarity.mjs
node scripts/test-bespoke-showcase-model.mjs
node scripts/test-bespoke-make-it-yours.mjs
node scripts/test-bespoke-test-proxy.mjs
python3 -m unittest discover -s scripts -p 'test_bespoke*.py' -v
echo "==> cushion challenge money model"
node scripts/check-cushion-math.mjs
echo "==> bespoke handoff endpoint"
node --test scripts/test-bespoke-dev-server.mjs scripts/test-bespoke-v2-contracts.mjs scripts/test-bespoke-handoff.mjs scripts/test-bespoke-provision.mjs scripts/test-bespoke-brief.mjs scripts/test-bespoke-guide.mjs scripts/test-bespoke-team-view.mjs scripts/test-bespoke-team-session.mjs scripts/test-print-slides.mjs scripts/test-print-slides-lib.mjs scripts/test-bespoke-canvas-toolbar.mjs scripts/test-bespoke-canvas-fit.mjs scripts/test-bespoke-background-structures.mjs scripts/test-bespoke-font-slots.mjs scripts/test-bespoke-standard-conversion.mjs scripts/test-bespoke-look-variety.mjs scripts/test-bespoke-saved-status.mjs scripts/test-bespoke-choices-summary.mjs scripts/test-bespoke-saved-session.mjs scripts/test-bespoke-test-waits.mjs scripts/test-bespoke-open-outcome.mjs scripts/test-bespoke-send-poll.mjs scripts/test-bespoke-service-messages.mjs scripts/test-bespoke-toolbar-band.mjs scripts/test-bespoke-recovered-draft.mjs scripts/test-bespoke-workflow-trigger.mjs
# Valid fixtures + any docs/phase-2/submissions/**/selection.json (skips *invalid*/*broken*)
python3 scripts/validate-bespoke-selection.py \
  scripts/test-fixtures/bespoke/selection-money-management.json
if [ -d docs/phase-2/submissions ]; then
  # macOS ships Bash 3.2, which does not provide mapfile/readarray.
  SUBMISSION_SELECTIONS=()
  while IFS= read -r selection; do
    SUBMISSION_SELECTIONS+=("$selection")
  done < <(find docs/phase-2/submissions -type f -name 'selection.json' | sort)
  if [ "${#SUBMISSION_SELECTIONS[@]}" -gt 0 ]; then
    python3 scripts/validate-bespoke-selection.py "${SUBMISSION_SELECTIONS[@]}"
  fi
fi
# Negative fixture must fail
python3 scripts/validate-bespoke-selection.py --expect-fail \
  scripts/test-fixtures/bespoke/selection-invalid-slug.json

# Browser checks share the exact-pinned Playwright + axe harness with the
# lesson accessibility gate. CI installs Chromium; classroom machines do not
# need Node or browser-test dependencies to run the static lessons.
if [ "${CI:-}" = "true" ] && { [ ! -d node_modules/playwright ] || [ ! -d node_modules/axe-core ]; }; then
  npm ci
  npx playwright install --with-deps chromium
fi
if [ -d node_modules/playwright ] && [ -d node_modules/axe-core ]; then
  echo "==> bespoke browser workflow"
  node scripts/test-bespoke-browser.mjs
  node scripts/test-bespoke-builder-browser.mjs
  node scripts/test-bespoke-simple-workflow.mjs
  node scripts/test-bespoke-preview-editor.mjs
  node scripts/test-bespoke-feature-inspector.mjs
  node scripts/test-bespoke-review-tools.mjs
  node scripts/test-bespoke-review-delivery-browser.mjs
  node scripts/test-bespoke-send-wait.mjs
  node scripts/test-bespoke-code-first.mjs
  node scripts/test-bespoke-session-switch.mjs
  node scripts/test-bespoke-saved-card.mjs
  node scripts/test-bespoke-guided-browser.mjs
  node scripts/test-bespoke-canvas-shell.mjs
  node scripts/test-bespoke-workflow-qa.mjs
  node scripts/test-bespoke-streamlined-workflow.mjs
  node scripts/test-bespoke-draft-conversion.mjs
  node scripts/test-bespoke-converted-send.mjs
  node scripts/test-bespoke-effective-paint.mjs
  node scripts/test-bespoke-effective-theme.mjs
  node scripts/test-bespoke-contract-qa.mjs
  node scripts/test-bespoke-visual-qa.mjs
  node scripts/test-bespoke-sidebar.mjs
  node scripts/test-bespoke-role-browser.mjs
  node scripts/test-bespoke-role-rendering.mjs
  node scripts/test-bespoke-title-layouts.mjs
  node scripts/test-bespoke-video-frames.mjs
  node scripts/test-bespoke-patterns.mjs
  node scripts/test-bespoke-showcase.mjs
  node scripts/test-bespoke-showcase-fit.mjs
  node scripts/test-bespoke-showcase-messages.mjs
  node scripts/generate-lesson-fingerprints.mjs --check
  echo "==> lesson slides fit the screen (room-scale lessons)"
  node scripts/check-lesson-fit.mjs
  echo "==> lesson navigation works in a browser (keys, remote, video, tabs, sidebar, swipe, reduced motion)"
  node --test scripts/test-lesson-navigation.mjs
  echo "==> offline lessons package opens from file://"
  offline_out="$(mktemp -d)"
  python3 scripts/build-offline-package.py --no-zip --out "$offline_out"
  node scripts/check-offline-package.mjs "$offline_out"/SPOKES-Lessons-Offline-*
  rm -rf "$offline_out"
  echo "==> print slides dialog and lesson printouts"
  node --test scripts/test-print-slides-browser.mjs scripts/test-print-slides-lessons.mjs
  echo "==> theme library title-slide layouts"
  node scripts/check-title-layouts.mjs
  echo "==> bespoke generated-design browser checks"
  node scripts/test-bespoke-design.mjs
else
  skip_browser "bespoke and lesson browser checks"
fi

# REPORT-ONLY: prints per-deck Flesch-Kincaid grades (grade-8 ceiling) and
# always exits 0. Turning this into a blocking check is a later, deliberate
# calibration decision — do not drop --baseline without one.
echo "==> bespoke theme library (generate --check + library sync)"
python3 scripts/generate-theme-library.py --check
python3 scripts/check-library-sync.py

echo "==> readability baseline (report-only)"
node scripts/readability-gate.mjs --baseline --format html \
  --allowlist config/readability-allowlist.json \
  lesson-*/index.html \
  || echo "readability baseline step failed (non-blocking)"

# Computed accessibility (axe-core WCAG A/AA, first slide view of every deck
# over file://). Ratchet: fails only on violations beyond the committed
# shrink-only allowlist scripts/a11y-baseline.json. The Node harness deps
# (devDependencies: playwright + axe-core) are test-only — the decks need
# nothing — so this step is skipped with a note when they are not installed.
# CI installs them; a bare classroom machine does not need them.
echo "==> a11y check (axe-core over lesson decks, ratchet vs committed baseline)"
if [ -d node_modules/playwright ] && [ -d node_modules/axe-core ]; then
  node scripts/a11y-check.mjs
else
  skip_browser "a11y check"
fi

if [ -n "$SKIPPED" ]; then
  if [ "${QUALITY_ALLOW_SKIP:-}" = "1" ]; then
    echo "quality.sh: passed, but the browser checks were SKIPPED (QUALITY_ALLOW_SKIP=1)"
    exit 0
  fi
  echo "quality.sh: FAILED. The browser checks did not run, so this run proves little." >&2
  echo "Install them (npm ci && npx playwright install chromium), or set QUALITY_ALLOW_SKIP=1 to accept a partial run." >&2
  exit 1
fi
echo "quality.sh: all checks passed"
