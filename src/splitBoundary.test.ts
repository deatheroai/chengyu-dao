// @vitest-environment node
/**
 * Written before the writing games moved to xiaozuojia (SPLIT-PLAN.md),
 * kept with their half removed:
 *
 * - every folder under src/ (and every api/ and e2e/ file) is listed,
 *   as an idiom-game part or as src/common/ (kept in step with
 *   xiaozuojia's copy, so it must not import the idiom game);
 * - the idiom game's storage keys are listed and are never carried by
 *   the move between sites.
 *
 * Typechecked by tsconfig.api.json (it needs Node types), not
 * tsconfig.json.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { isMovedKey, MOVE_META_PREFIX } from "./common/move/keys";

type Side = "idiom" | "common";

const SRC_FOLDERS: Record<string, Side> = {
  "idiom-door": "idiom",
  idioms: "idiom",
  shared: "idiom",
  retired: "idiom",
  common: "common",
};

const API_FILES: Record<string, Side> = {
  "cloud-save": "idiom",
};

const E2E_FILES: Record<string, Side> = {
  move: "common",
  retired: "idiom",
  "cloud-save": "idiom",
  "idiom-door": "idiom",
  "idiom-door-resurface": "idiom",
  "idiom-match": "idiom",
  "writing-stage": "idiom",
  "helpers/doorJump": "idiom",
  "helpers/fullSession": "idiom",
  "helpers/idiomMatch": "idiom",
  "helpers/writingStage": "idiom",
};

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

  it("common imports nothing of the idiom game", () => {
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

  it("the idiom game's keys are listed and never moved", () => {
    const found = keyLiterals("idiom").filter((k) => k.startsWith("idiom-") || k.startsWith("chengyu-dao"));
    expect(found).toEqual([...IDIOM_KEYS].sort());
    for (const k of IDIOM_KEYS) expect(isMovedKey(k), k).toBe(false);
  });
});
