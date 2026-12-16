/**
 * The "we're moving" strip on the writing games here on chengyu-dao
 * (SPLIT-PLAN.md, Phase 3). It only links to move.html: it reads one
 * key and writes nothing but its own dismissal, for this tab only.
 *
 * Before the move: 🚚 我们要搬家啦 → move.html.
 * After this browser's move is confirmed: 已经搬到新网站 → the new site.
 *
 * Not on feelings-star.html, whose battle fills the screen exactly, so a
 * strip would push its bottom edge off-screen.
 *
 * Removed with the writing games in Phase 6.
 */
import { doneKey } from "../common/move/keys";

const NEW_SITE = "https://xiaozuojia.vercel.app";
const HIDE_KEY = "chengyu-dao-move:banner-hidden";

const testMode = new URLSearchParams(location.search).has("test");

function moved(): boolean {
  try {
    return localStorage.getItem(doneKey(testMode)) !== null;
  } catch {
    return false;
  }
}

function hiddenThisTab(): boolean {
  try {
    return sessionStorage.getItem(HIDE_KEY) === "1";
  } catch {
    return false;
  }
}

const CSS = `
#move-banner {
  display: flex; align-items: center; gap: 8px;
  margin: 0; padding: 8px 12px;
  padding-top: max(8px, env(safe-area-inset-top));
  background: #fff1d6; color: #5a3d00;
  font: 600 15px/1.4 system-ui, -apple-system, "PingFang SC", "Noto Sans SC", sans-serif;
  border-bottom: 1px solid #f2c46b;
}
#move-banner a { color: inherit; flex: 1; text-decoration: none; }
#move-banner a small { display: block; font-weight: 400; font-size: 12px; opacity: 0.8; }
#move-banner button {
  font: inherit; border: 0; background: transparent; color: inherit;
  min-width: 36px; min-height: 36px; border-radius: 18px;
}
`;

export function showMoveBanner(): void {
  if (hiddenThisTab() || document.getElementById("move-banner")) return;
  const done = moved();
  const style = document.createElement("style");
  style.textContent = CSS;
  const bar = document.createElement("div");
  bar.id = "move-banner";
  bar.setAttribute("role", "note");
  const link = document.createElement("a");
  if (done) {
    link.href = `${NEW_SITE}/${testMode ? "?test" : ""}`;
    link.innerHTML = "✓ 已经搬到新网站「小作家」，请到那里玩 →<small>Moved: play on xiaozuojia.vercel.app</small>";
  } else {
    link.href = `/move.html${testMode ? "?test" : ""}`;
    link.innerHTML = "🚚 我们要搬家啦！→ 搬到「小作家」<small>These games are moving to xiaozuojia.vercel.app</small>";
  }
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "关闭");
  close.textContent = "✕";
  close.onclick = () => {
    try {
      sessionStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* private mode: just hide */
    }
    bar.remove();
  };
  bar.append(link, close);
  document.head.append(style);
  document.body.prepend(bar);
}

showMoveBanner();
