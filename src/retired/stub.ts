/**
 * The writing games' old pages here, after they moved to
 * xiaozuojia.vercel.app (SPLIT-PLAN.md, Phase 6). Each old page is a
 * stub that keeps its bookmarks working:
 *
 * - if this browser still has writing-game progress here that was never
 *   moved (no confirmed move recorded), it opens move.html, so nothing
 *   is left behind;
 * - otherwise it goes to the same game on the new site.
 *
 * It never writes or deletes anything. ?test is kept either way, and in
 * test mode only the test copies count.
 */
import { doneKey, isSelected } from "../common/move/keys";

export const NEW_SITE = "https://xiaozuojia.vercel.app";

export function hasUnmovedProgress(store: Pick<Storage, "length" | "key" | "getItem">, testMode: boolean): boolean {
  if (store.getItem(doneKey(testMode)) !== null) return false;
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (key !== null && isSelected(key, testMode)) return true;
  }
  return false;
}

export function destination(loc: Pick<Location, "pathname" | "search" | "hash">, unmoved: boolean): string {
  return unmoved ? `/move.html${loc.search}` : `${NEW_SITE}${loc.pathname}${loc.search}${loc.hash}`;
}

function run(): void {
  const testMode = new URLSearchParams(location.search).has("test");
  let unmoved = false;
  try {
    unmoved = hasUnmovedProgress(localStorage, testMode);
  } catch {
    /* storage blocked: nothing here to move */
  }
  location.replace(destination(location, unmoved));
}

if (typeof document !== "undefined" && document.documentElement.dataset.retired === "") run();
