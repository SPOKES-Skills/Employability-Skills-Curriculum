import assert from 'node:assert/strict';
import test from 'node:test';

const { recoveredDraft } = await import('../bespoke/recovered-draft.mjs');

const copy = (over = {}) => JSON.stringify({ design: { fonts: { heading: 'oswald' } }, lessonId: 'money-management', teamName: 'Built here', changes: [], redo: [], ...over });

test('a recovered draft waits for Save for the team', () => {
  // On the reload a recovered draft looks like browser work ahead of its own save, which is saved at once.
  assert.equal(JSON.parse(recoveredDraft(copy())).autosavePaused, true);
  assert.equal(JSON.parse(recoveredDraft(copy({ autosavePaused: false }))).autosavePaused, true);
});

test('everything else in the recovery copy is kept as it was', () => {
  const stored = copy({ stepId: 'slides', guide: { on: true, index: 3 } });
  assert.deepEqual(JSON.parse(recoveredDraft(stored)), { ...JSON.parse(stored), autosavePaused: true });
});

test('a copy that is already paused comes back with the same content', () => {
  const stored = copy({ autosavePaused: true });
  assert.deepEqual(JSON.parse(recoveredDraft(stored)), JSON.parse(stored));
});

test('a copy that cannot be read comes back unchanged, without throwing', () => {
  // The page keeps an unreadable draft as the recovery copy rather than lose it, and reports it on load.
  for (const unreadable of ['{"design":', 'not a draft', '']) assert.equal(recoveredDraft(unreadable), unreadable);
});

test('a copy that is not a draft object comes back unchanged', () => {
  for (const other of ['null', '[]', '"text"', '42', 'true']) assert.equal(recoveredDraft(other), other);
});
