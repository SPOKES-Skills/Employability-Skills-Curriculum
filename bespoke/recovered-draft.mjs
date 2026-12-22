// Decides what Recover previous draft stores as the browser draft.
// Pure: the stored recovery copy in, the draft to store out. builder-app.mjs carries it out.

/**
 * After the reload a recovered draft looks like browser work ahead of its own save, which is saved at once.
 * So it carries the pause a restored backup has, and shared autosave waits for Save for the team.
 */
export function recoveredDraft(recoveryCopy) {
  let draft;
  try {
    draft = JSON.parse(recoveryCopy);
  } catch {
    // The page keeps a draft it could not read as the recovery copy. Handed back unchanged, the page reports it on load.
    return recoveryCopy;
  }
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return recoveryCopy;
  return JSON.stringify({ ...draft, autosavePaused: true });
}
