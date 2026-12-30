/** Raise it when a draft changes shape, so nobody gets an old one that no longer fits. */
const version = 1;

function nameOf(key: string): string {
  return `draft/${version}/${key}`;
}

/** What someone typed before but didn't send, also before a reload. Only in the same tab. Nothing on the server. */
export function readDraft<T>(key: string): T | undefined {
  try {
    const kept = sessionStorage.getItem(nameOf(key));
    // Only `keepDraft` writes here, and a new shape gets a new version.
    return kept === null ? undefined : (JSON.parse(kept) as T);
  } catch {
    return undefined;
  }
}

/** The key must have the id of the person in it, so nobody else on the same device gets it. Never for passwords. */
export function keepDraft(key: string, draft: unknown) {
  try {
    sessionStorage.setItem(nameOf(key), JSON.stringify(draft));
  } catch {
    // Some browsers forbid it or run out of room. Then it only stays until the form closes.
  }
}

export function forgetDraft(key: string) {
  try {
    sessionStorage.removeItem(nameOf(key));
  } catch {
    // Nothing was kept either.
  }
}
