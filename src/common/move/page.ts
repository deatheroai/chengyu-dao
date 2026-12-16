/**
 * move.html: moving saved progress between chengyu-dao and xiaozuojia
 * (SPLIT-PLAN.md). The same file ships on both sites; each site's
 * move.html names the other one in <meta name="move-partner">.
 *
 * The page has three states, read from the address:
 *
 * - no hash: what this site holds, with 下载备份 (backup file), 搬家
 *   (send to the partner site) and 从备份文件导入 (import a file);
 * - #data=…: a payload arriving from the partner site. Checked, shown,
 *   and written only after 确认. Then a receipt goes back;
 * - #receipt=…: the partner site's receipt for what this site sent.
 *   Only a complete receipt records the move as done.
 *
 * Nothing here deletes a saved key.
 *
 * <meta name="move-also-from"> can name more origins (space-separated)
 * whose links are accepted too, e.g. an old preview address where
 * progress was saved. The receipt goes back to whichever origin sent
 * the payload.
 *
 * On localhost (dev servers and the e2e tests) `?partner=<origin>` and
 * `?also=<origins>` stand in for the meta tags, so local servers can
 * play the sites. Anywhere else they're fixed by the page.
 */
import { doneKey } from "./keys";
import {
  applyImport,
  checkReceipt,
  decodeJson,
  encodeJson,
  makePayload,
  MAX_LINK_CHARS,
  planImport,
  readHash,
  readPayload,
  type ImportPlan,
  type MovePayload,
} from "./payload";
import { summarize, summaryText } from "./summary";

const FILE_KIND = "xiaozuojia-move-file";

const params = new URLSearchParams(location.search);
const testMode = params.has("test");
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

function partnerOrigin(): string | null {
  const raw = (isLocal && params.get("partner")) || document.querySelector<HTMLMetaElement>('meta[name="move-partner"]')?.content;
  try {
    return raw ? new URL(raw).origin : null;
  } catch {
    return null;
  }
}

const partner = partnerOrigin();
const self = location.origin;

/** Origins whose links this page accepts: the partner, plus any named
 * in move-also-from. */
function acceptedSources(): string[] {
  const raw = (isLocal && params.get("also")) || document.querySelector<HTMLMetaElement>('meta[name="move-also-from"]')?.content || "";
  const out = partner ? [partner] : [];
  for (const item of raw.split(/\s+/).filter(Boolean)) {
    try {
      out.push(new URL(item).origin);
    } catch {
      /* ignore a malformed entry */
    }
  }
  return out;
}

const sources = acceptedSources();

/** Another site's move page, keeping ?test, and on localhost telling it
 * who its own partner is (this site). */
function moveUrl(origin: string | null, hash: string): string {
  const q = new URLSearchParams();
  if (testMode) q.set("test", "");
  if (isLocal) q.set("partner", self);
  const qs = q.toString().replace(/=(?=&|$)/g, "");
  return `${origin}/move.html${qs ? `?${qs}` : ""}#${hash}`;
}

const partnerUrl = (hash: string) => moveUrl(partner, hash);

/** Readable names for keys, e.g. "的地得分篮子". */
const names = (keys: string[]) => [...new Set(summarize(keys.map((key) => ({ key, value: "" }))).map((l) => l.name))];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function show(id: string): void {
  for (const el of document.querySelectorAll<HTMLElement>("[data-view]")) el.hidden = el.id !== id;
}

function list(el: HTMLElement, lines: string[]): void {
  el.replaceChildren(
    ...lines.map((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      return li;
    }),
  );
}

function fail(title: string, detail: string): void {
  $("fail-title").textContent = title;
  $("fail-detail").textContent = detail;
  show("view-fail");
}

/** Drop #data / #receipt from the address bar and from history, so the
 * payload isn't left in the browser's history. */
function clearHash(): void {
  history.replaceState(null, "", location.pathname + location.search);
}

function readDone(): { at: string; to: string } | null {
  try {
    const raw = localStorage.getItem(doneKey(testMode));
    return raw ? (JSON.parse(raw) as { at: string; to: string }) : null;
  } catch {
    return null;
  }
}

function stamp(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("zh-CN", { hour12: false });
}

// ---------- no hash: this site's records ----------

async function showHome(): Promise<void> {
  show("view-home");
  $("site-name").textContent = self;
  $("partner-name").textContent = partner ?? "（没有设置）";
  const payload = await makePayload(localStorage, { from: self, testMode });
  const lines = summaryText(summarize(payload.entries));
  list($("home-summary"), lines);
  $("home-empty").hidden = lines.length > 0;
  const done = readDone();
  $("home-done").hidden = !done;
  if (done) $("home-done-text").textContent = `${stamp(done.at)} 已经搬到 ${done.to}，记录也还留在这里。`;

  const encoded = await encodeJson(payload);
  const sendBtn = $<HTMLButtonElement>("btn-send");
  const backupBtn = $<HTMLButtonElement>("btn-backup");
  const tooBig = encoded.length > MAX_LINK_CHARS;
  sendBtn.disabled = lines.length === 0 || !partner || tooBig;
  backupBtn.disabled = lines.length === 0;
  $("home-too-big").hidden = !tooBig;

  sendBtn.onclick = () => {
    location.href = partnerUrl(`data=${encoded}`);
  };
  backupBtn.onclick = () => {
    const file = JSON.stringify({ kind: FILE_KIND, from: self, at: payload.at, data: encoded });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([file], { type: "application/json" }));
    a.download = `xiaozuojia-backup-${payload.at.slice(0, 10)}${testMode ? "-test" : ""}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };
  $<HTMLInputElement>("file-input").onchange = async (ev) => {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as { kind?: unknown; data?: unknown };
      if (parsed.kind !== FILE_KIND || typeof parsed.data !== "string") throw new Error("不是搬家备份文件");
      await receive(parsed.data, "file");
    } catch (err) {
      fail("这个文件打不开", `Nothing was written. (${(err as Error).message})`);
    }
  };
}

// ---------- #data=…: receiving ----------

async function receive(text: string, source: "link" | "file"): Promise<void> {
  const read = await readPayload(text, testMode);
  if (!read.ok) {
    fail("这些记录有问题，没有搬进来", `Nothing was written: ${read.reason}.`);
    return;
  }
  const payload = read.value;
  if (source === "link" && !sources.includes(payload.from)) {
    fail("这个链接不是从旧网站来的", `Nothing was written: it came from ${payload.from}, not ${partner ?? "the partner site"}.`);
    return;
  }
  const plan = planImport(payload, localStorage);
  show("view-receive");
  $("recv-from").textContent = payload.from;
  $("recv-at").textContent = stamp(payload.at);
  list($("recv-summary"), summaryText(summarize(payload.entries)));
  $("recv-counts").textContent = `新的 ${plan.add.length} 项 · 一样的 ${plan.same.length} 项 · 不一样的 ${plan.conflicts.length} 项`;
  renderConflicts(plan);
  const btn = $<HTMLButtonElement>("btn-confirm");
  btn.disabled = false;
  btn.onclick = async () => {
    btn.disabled = true;
    await confirmImport(payload, plan, source);
  };
}

function renderConflicts(plan: ImportPlan): void {
  const box = $("recv-conflicts");
  box.hidden = plan.conflicts.length === 0;
  const items = plan.conflicts.map(({ entry }) => {
    const label = document.createElement("label");
    label.className = "conflict";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.value = entry.key;
    const name = summaryText(summarize([entry]))[0] ?? entry.key;
    label.append(cb, ` 用搬来的替换：${name}`);
    const small = document.createElement("small");
    small.textContent = entry.key;
    label.append(small);
    return label;
  });
  $("recv-conflict-list").replaceChildren(...items);
}

async function confirmImport(payload: MovePayload, plan: ImportPlan, source: "link" | "file"): Promise<void> {
  const replace = new Set(
    [...document.querySelectorAll<HTMLInputElement>("#recv-conflict-list input:checked")].map((cb) => cb.value),
  );
  let result;
  try {
    result = await applyImport(payload, plan, localStorage, { replace, from: self });
  } catch (err) {
    fail("没有搬完", `Saving stopped part-way (${(err as Error).message}). Nothing was deleted; you can run the move again.`);
    return;
  }
  show("view-received");
  list(
    $("done-summary"),
    [
      `写进来 ${result.written.length} 项`,
      result.backedUp.length ? `替换前备份了 ${result.backedUp.length} 项` : "",
      result.kept.length ? `保留这里原来的 ${result.kept.length} 项` : "",
    ].filter(Boolean),
  );
  const keptBox = $("received-kept");
  keptBox.hidden = result.kept.length === 0;
  $("received-kept-names").textContent = names(result.kept).join("、");
  const back = $<HTMLButtonElement>("btn-back");
  const canReturn = source === "link" && sources.includes(payload.from);
  back.hidden = !canReturn;
  $("received-file-note").hidden = canReturn;
  const receipt = await encodeJson(result.receipt);
  back.onclick = () => {
    location.href = moveUrl(payload.from, `receipt=${receipt}`);
  };
}

// ---------- #receipt=…: the move is checked ----------

async function checkMove(text: string): Promise<void> {
  let receipt: unknown;
  try {
    receipt = await decodeJson(text);
  } catch {
    fail("回执打不开", "The receipt link is damaged. The move is not marked as done; nothing was changed.");
    return;
  }
  if ((receipt as { from?: unknown })?.from !== partner) {
    fail("回执不是从新网站来的", "The move is not marked as done; nothing was changed.");
    return;
  }
  const sent = await makePayload(localStorage, { from: self, testMode });
  const check = checkReceipt(sent, receipt);
  if (!check.ok) {
    fail("回执有问题", `The move is not marked as done (${check.reason}).`);
    return;
  }
  if (!check.value.complete) {
    show("view-incomplete");
    list($("missing-list"), check.value.missing);
    return;
  }
  localStorage.setItem(doneKey(testMode), JSON.stringify({ at: new Date().toISOString(), to: partner, kept: check.value.kept }));
  show("view-moved");
  const link = $<HTMLAnchorElement>("moved-link");
  link.href = `${partner}/${testMode ? "?test" : ""}`;
  link.textContent = partner ?? "";
  $("moved-kept").hidden = check.value.kept.length === 0;
  $("moved-kept-names").textContent = names(check.value.kept).join("、");
}

// ---------- start ----------

async function start(): Promise<void> {
  $("test-badge").hidden = !testMode;
  $("btn-home").onclick = () => {
    clearHash();
    void showHome();
  };
  const { data, receipt } = readHash(location.hash);
  if (data) {
    clearHash();
    await receive(data, "link");
  } else if (receipt) {
    clearHash();
    await checkMove(receipt);
  } else {
    await showHome();
  }
}

start().catch((err: unknown) => fail("出错了", `Nothing was changed. (${String(err)})`));
