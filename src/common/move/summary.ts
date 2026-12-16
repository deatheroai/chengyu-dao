/**
 * A short, readable list of what a move carries, so the grown-up can
 * compare what the old site sent with what the new site received
 * ("一起编故事: 5 个故事").
 */

const GAME_NAMES: Record<string, string> = {
  "story-builder": "一起编故事",
  "story-writer": "读一读 · 写一写",
  "sentence-grower": "句子长大了",
  "sharp-eyes": "火眼金睛",
  "feelings-star": "心情星际巡逻队",
  "story-order": "故事排排队",
  "de-di-de": "的地得分篮子",
};

export interface SummaryLine {
  game: string;
  name: string;
  /** Saved items for this game. */
  keys: number;
  /** Only for 一起编故事: how many stories are in her library. */
  stories?: number;
}

/** The game a key belongs to: "chengyu-dao:<game>:…" or "story-writer:…". */
export function gameOf(key: string): string {
  if (key.startsWith("story-writer:")) return "story-writer";
  return key.split(":")[1] ?? "?";
}

function storyCount(value: string): number | undefined {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.length : undefined;
  } catch {
    return undefined;
  }
}

export function summarize(entries: { key: string; value: string }[]): SummaryLine[] {
  const byGame = new Map<string, SummaryLine>();
  for (const { key, value } of entries) {
    const game = gameOf(key);
    let line = byGame.get(game);
    if (!line) {
      line = { game, name: GAME_NAMES[game] ?? game, keys: 0 };
      byGame.set(game, line);
    }
    line.keys++;
    if (/^chengyu-dao:story-builder:library:v1(:test)?$/.test(key)) {
      line.stories = storyCount(value);
    }
  }
  const order = Object.keys(GAME_NAMES);
  const rank = (g: string) => (order.includes(g) ? order.indexOf(g) : order.length);
  return [...byGame.values()].sort((a, b) => rank(a.game) - rank(b.game));
}

export function summaryText(lines: SummaryLine[]): string[] {
  return lines.map((l) =>
    l.stories !== undefined ? `${l.name}：${l.stories} 个故事` : `${l.name}：${l.keys} 项记录`,
  );
}
