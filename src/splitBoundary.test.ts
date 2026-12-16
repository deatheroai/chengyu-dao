// @vitest-environment node
/**
 * Keeps the idiom game and the writing games separable, ahead of the
 * writing games moving to their own repo (SPLIT-PLAN.md):
 *
 * - every folder under src/ (and every api/ and e2e/ file) belongs to
 *   exactly one side, or to src/common/, which both sides keep;
 * - neither side imports the other, and src/common/ imports neither;
 * - every key the writing games save under is on the list below and
 *   matches the move rule (src/common/move/keys.ts), so the move
 *   carries it. The idiom game's keys must not match the rule.
 *
 * Typechecked by tsconfig.api.json (it needs Node types), not
 * tsconfig.json.
 *
 * If this fails because you added a folder, a file or a storage key,
 * add it to the right list below. A new writing-game key must start
 * with "chengyu-dao:" or "story-writer:".
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { isMovedKey, MOVE_META_PREFIX } from "./common/move/keys";

type Side = "idiom" | "writing" | "common";

const SRC_FOLDERS: Record<string, Side> = {
  "idiom-door": "idiom",
  idioms: "idiom",
  shared: "idiom",
  "story-builder": "writing",
  reading: "writing",
  "sentence-grower": "writing",
  "sharp-eyes": "writing",
  "feelings-star": "writing",
  "story-order": "writing",
  "de-di-de": "writing",
  common: "common",
  "move-banner": "writing",
};

const API_FILES: Record<string, Side> = {
  "cloud-save": "idiom",
  "story-partner": "writing",
};

const E2E_FILES: Record<string, Side> = {
  move: "common",
  "move-banner": "writing",
  "cloud-save": "idiom",
  "idiom-door": "idiom",
  "idiom-door-resurface": "idiom",
  "idiom-match": "idiom",
  "writing-stage": "idiom",
  "helpers/doorJump": "idiom",
  "helpers/fullSession": "idiom",
  "helpers/idiomMatch": "idiom",
  "helpers/writingStage": "idiom",
  "story-builder": "writing",
  "story-writer": "writing",
  "sentence-grower": "writing",
  "sharp-eyes": "writing",
  "feelings-star": "writing",
  "story-order": "writing",
  "de-di-de": "writing",
};

/** Every localStorage key the writing games use, `*` for a variable
 * part. Their `:test` copies are made by appending ":test". */
const WRITING_KEYS = [
  "chengyu-dao:de-di-de:progress:v1",
  "chengyu-dao:feelings-star:food:v1",
  "chengyu-dao:feelings-star:mission",
  "chengyu-dao:feelings-star:v1",
  "chengyu-dao:sentence-grower:garden:v1",
  "chengyu-dao:sharp-eyes:progress:v1",
  "chengyu-dao:story-builder:library:v1",
  "chengyu-dao:story-builder:pinyin",
  "chengyu-dao:story-builder:taught:v1",
  "chengyu-dao:story-order:level:v1",
  "chengyu-dao:story-order:progress:v1",
  "story-writer:v1:*",
];

const IDIOM_KEYS = [
  "chengyu-dao-dev-idiom-seed-override",
  "idiom-cloud-code",
  "idiom-match-milestone-history",
  "idiom-session-history",
];

const ROOT = fileURLToPath(new URL("..", import.meta.url));

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}

const isCode = (p: string) => /\.(ts|mts|js|mjs)$/.test(p);
const rel = (p: string) => relative(ROOT, p).replace(/\\/g, "/");

function sideOf(file: string): Side | undefined {
  const r = rel(file);
  let m = r.match(/^src\/([^/]+)\//);
  if (m) return SRC_FOLDERS[m[1]];
  m = r.match(/^api\/(.+?)(\.test)?\.ts$/);
  if (m) return API_FILES[m[1]];
  m = r.match(/^e2e\/(.+?)(\.spec)?\.ts$/);
  if (m) return E2E_FILES[m[1]];
  return undefined;
}

const codeFiles = [
  ...filesUnder(join(ROOT, "src")).filter((p) => isCode(p) && !rel(p).match(/^src\/[^/]+\.test\.ts$/)),
  ...filesUnder(join(ROOT, "api")).filter(isCode),
  ...filesUnder(join(ROOT, "e2e")).filter(isCode),
];

function relativeImports(source: string): string[] {
  const specs: string[] = [];
  const re = /(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|import\s*["']([^"']+)["']/g;
  for (const m of source.matchAll(re)) {
    const spec = m[1] ?? m[2] ?? m[3];
    if (spec.startsWith(".")) specs.push(spec);
  }
  return specs;
}

describe("split boundary", () => {
  it("every src folder, api file and e2e file belongs to one side", () => {
    const srcFolders = readdirSync(join(ROOT, "src")).filter((n) => statSync(join(ROOT, "src", n)).isDirectory());
    expect(srcFolders.filter((f) => !(f in SRC_FOLDERS))).toEqual([]);
    expect(codeFiles.filter((f) => !sideOf(f)).map(rel)).toEqual([]);
  });

  it("neither side imports the other, and common imports neither", () => {
    const crossings: string[] = [];
    for (const file of codeFiles) {
      const from = sideOf(file);
      for (const spec of relativeImports(readFileSync(file, "utf8"))) {
        const target = resolve(dirname(file), spec);
        if (!rel(target).match(/^(src|api|e2e)\//)) continue;
        const to = sideOf(target.endsWith(".js") ? target.replace(/\.js$/, ".ts") : target + ".ts") ?? sideOf(join(target, "index.ts"));
        if (!to || to === from || to === "common") continue;
        crossings.push(`${rel(file)} -> ${spec}`);
      }
    }
    expect(crossings).toEqual([]);
  });
});

describe("storage keys", () => {
  /** String literals that look like a storage key, in files that touch
   * storage. `${…}` parts become `*`. */
  function keyLiterals(side: Side): string[] {
    const found = new Set<string>();
    for (const file of codeFiles) {
      if (sideOf(file) !== side || !rel(file).startsWith("src/") || /\.test\.ts$/.test(file)) continue;
      const src = readFileSync(file, "utf8").replace(/\$\{[^}]*\}/g, "*");
      if (!/localStorage|getItem|setItem/.test(src)) continue;
      for (const m of src.matchAll(/["'`]([a-z][a-z0-9-]*(?::[a-z0-9*.-]*)+|[a-z]+(?:-[a-z0-9]+){2,})["'`]/g)) {
        // Skip prefix fragments ("chengyu-dao:") and suffix templates (`*:test`).
        if (m[1].endsWith(":") || m[1].startsWith("*")) continue;
        // The move's own bookkeeping (src/common/move/keys.ts), never moved.
        if (m[1].startsWith(MOVE_META_PREFIX)) continue;
        found.add(m[1]);
      }
    }
    return [...found].sort();
  }

  it("the writing games' keys are exactly the listed ones", () => {
    expect(keyLiterals("writing")).toEqual([...WRITING_KEYS].sort());
  });

  it("every writing-game key, and its :test copy, is carried by the move", () => {
    for (const k of WRITING_KEYS) {
      const sample = k.replace("*", "some-story");
      expect(isMovedKey(sample), k).toBe(true);
      expect(isMovedKey(`${sample}:test`), k).toBe(true);
    }
  });

  it("the idiom game's keys are listed and never moved", () => {
    const found = keyLiterals("idiom").filter((k) => k.startsWith("idiom-") || k.startsWith("chengyu-dao"));
    expect(found).toEqual([...IDIOM_KEYS].sort());
    for (const k of IDIOM_KEYS) expect(isMovedKey(k), k).toBe(false);
  });
});
