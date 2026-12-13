/**
 * Drag-to-reorder with pointer events (touch, pen and mouse). While an
 * item is held it follows the finger; letting go calls `onMove(from,
 * to)`. A press that hardly moves is a tap instead.
 *
 * axis "y" (a vertical list, the comic strip): the others slide aside
 * to show where it will land. axis "xy" (chips that wrap over lines, the
 * 组句 chunks): the item under the finger is marked as where it lands.
 */

export interface DragOptions {
  /** The list items, in order. */
  items: () => HTMLElement[];
  /** Space between items, in px (the list's CSS gap). */
  gap: number;
  onMove: (from: number, to: number) => void;
  onTap: (index: number) => void;
  axis?: "y" | "xy";
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The box under (x, y), or else the one whose centre is nearest. */
export function nearestIndex(boxes: Box[], x: number, y: number): number {
  let best = -1;
  let bestD = Infinity;
  boxes.forEach((b, i) => {
    if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) {
      best = i;
      bestD = -1;
      return;
    }
    if (bestD < 0) return;
    const d = Math.hypot(x - (b.left + b.right) / 2, y - (b.top + b.bottom) / 2);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

const TAP_SLOP = 8;
const EDGE = 70;
const SCROLL_STEP = 10;

/** Where an item lands: the slot whose midpoint its centre has passed. */
export function dropIndex(mids: number[], from: number, centre: number): number {
  let to = from;
  while (to < mids.length - 1 && centre > mids[to + 1]) to++;
  while (to > 0 && centre < mids[to - 1]) to--;
  return to;
}

export function enableDrag(list: HTMLElement, opts: DragOptions): void {
  const xy = opts.axis === "xy";
  let pointer: number | null = null;
  let startX = 0;
  let lastClientX = 0;
  let boxes: Box[] = [];
  let from = -1;
  let to = -1;
  let startY = 0;
  let lastClientY = 0;
  let startScroll = 0;
  let dragging = false;
  let mids: number[] = [];
  let shift = 0;
  let frame = 0;

  const itemAt = (target: EventTarget | null): number => {
    const el = (target as HTMLElement | null)?.closest?.<HTMLElement>("[data-slot]");
    return el ? opts.items().indexOf(el) : -1;
  };

  const layout = () => {
    const items = opts.items();
    const dy = lastClientY + window.scrollY - (startY + startScroll);
    if (xy) {
      const dx = lastClientX - startX;
      items[from].style.transform = `translate(${dx}px, ${dy}px)`;
      const found = nearestIndex(boxes, lastClientX, lastClientY + window.scrollY);
      if (found >= 0) to = found;
      items.forEach((el, i) => el.classList.toggle("drop-target", i === to && i !== from));
      return;
    }
    items[from].style.transform = `translateY(${dy}px)`;
    const centre = mids[from] + dy;
    to = dropIndex(mids, from, centre);
    items.forEach((el, i) => {
      if (i === from) return;
      let y = 0;
      if (from < to && i > from && i <= to) y = -shift;
      if (to < from && i >= to && i < from) y = shift;
      el.style.transform = y ? `translateY(${y}px)` : "";
    });
  };

  const autoScroll = () => {
    frame = 0;
    if (!dragging) return;
    let step = 0;
    if (lastClientY < EDGE) step = -SCROLL_STEP;
    else if (lastClientY > window.innerHeight - EDGE) step = SCROLL_STEP;
    if (step) {
      const before = window.scrollY;
      window.scrollBy(0, step);
      if (window.scrollY !== before) layout();
      frame = requestAnimationFrame(autoScroll);
    }
  };

  const reset = () => {
    for (const el of opts.items()) {
      el.style.transform = "";
      el.classList.remove("drop-target");
    }
    list.classList.remove("dragging");
    opts.items()[from]?.classList.remove("lifted");
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    dragging = false;
  };

  list.addEventListener("pointerdown", (e) => {
    if (pointer !== null || e.button > 0) return;
    if ((e.target as HTMLElement).closest(".speak-btn")) return;
    const i = itemAt(e.target);
    if (i < 0) return;
    pointer = e.pointerId;
    from = to = i;
    startY = lastClientY = e.clientY;
    startX = lastClientX = e.clientX;
    startScroll = window.scrollY;
    dragging = false;
    list.setPointerCapture(e.pointerId);
  });

  list.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pointer) return;
    lastClientY = e.clientY;
    lastClientX = e.clientX;
    if (!dragging) {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) < TAP_SLOP) return;
      dragging = true;
      const items = opts.items();
      boxes = items.map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        return { left: r.left, right: r.right, top, bottom: top + r.height };
      });
      mids = items.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + window.scrollY + r.height / 2;
      });
      shift = items[from].getBoundingClientRect().height + opts.gap;
      list.classList.add("dragging");
      items[from].classList.add("lifted");
    }
    e.preventDefault();
    layout();
    if (!frame) frame = requestAnimationFrame(autoScroll);
  });

  const end = (e: PointerEvent, cancelled: boolean) => {
    if (e.pointerId !== pointer) return;
    const wasDragging = dragging;
    const [a, b] = [from, to];
    reset();
    if (cancelled) return;
    if (wasDragging) opts.onMove(a, b);
    else opts.onTap(a);
  };
  list.addEventListener("pointerup", (e) => end(e, false));
  list.addEventListener("pointercancel", (e) => end(e, true));
}
