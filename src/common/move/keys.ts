/**
 * Which saved-progress keys the move between the old site
 * (chengyu-dao) and the new one (xiaozuojia) carries. See SPLIT-PLAN.md.
 *
 * The rule: every key that starts with one of MOVED_PREFIXES belongs to
 * the writing games and moves. The idiom game's keys (idiom-*,
 * chengyu-dao-dev-*) match neither prefix and stay.
 *
 * `src/splitBoundary.test.ts` lists every storage key in the code and
 * fails if a writing-game key doesn't match this rule, so a new game
 * can't be left behind silently. A new writing game must keep its keys
 * under one of these prefixes.
 */
export const MOVED_PREFIXES = ["chengyu-dao:", "story-writer:"] as const;

/** The move's own bookkeeping. Deliberately outside MOVED_PREFIXES
 * ("chengyu-dao-move:" has a hyphen, not a colon), so it is never
 * itself moved. */
export const MOVE_META_PREFIX = "chengyu-dao-move:";

/** Keys the games use in ?test mode end in this. */
export const TEST_SUFFIX = ":test";

export function isMovedKey(key: string): boolean {
  return MOVED_PREFIXES.some((p) => key.startsWith(p) && key.length > p.length);
}

/**
 * In ?test mode only the games' test copies move, so a dry run on the
 * real phone never touches real progress on either site.
 */
export function isSelected(key: string, testMode: boolean): boolean {
  return isMovedKey(key) && key.endsWith(TEST_SUFFIX) === testMode;
}

export const doneKey = (testMode: boolean) =>
  `${MOVE_META_PREFIX}${testMode ? "test:" : ""}done`;

export const backupKey = (at: string, key: string) =>
  `${MOVE_META_PREFIX}backup:${at}:${key}`;
