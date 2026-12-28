"use client";

import { useEffect, useRef } from "react";

/** Fastest the pen moves, in pixels per millisecond, so a jump down the page still looks drawn. */
const DRAW = { fastest: 2.3, ease: 180 };
/** Rewinding is quicker, or the page would be out of sight before its line had gone. */
const REWIND = { fastest: 7, ease: 70 };

/** Scroll position against length drawn. Both only ever increase. */
type Key = { scroll: number; length: number };
type Ground = { element: Element; starts: number };

/**
 * One line through the whole page. It leaves the left edge under the name, then winds from margin to
 * margin: the bottom of every [data-ground] element is a stretch of it. When a page locks into place, the
 * line has crossed it and run off its bottom edge. It stops at [data-line-end].
 */
export function InkLine() {
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    const page = svg.current?.parentElement;
    const end = page?.querySelector("[data-line-end]");
    if (!page || !end) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let keys: Key[] = [];
    let grounds: Ground[] = [];
    /** Point reached, counted in keys. Only scrolling up takes it back, so opening details doesn't. */
    let reached = 0;
    let scrolled = window.scrollY;
    let shown = 0;
    let frame = 0;
    let last = 0;

    const measure = () => {
      const origin = page.getBoundingClientRect();
      const height = window.innerHeight;
      const left = Math.max(14, Math.min(56, origin.width * 0.035));
      const right = origin.width - left;
      const radius = Math.min(40, origin.width * 0.06);
      const arc = (Math.PI / 2) * radius;
      const elements = [...page.querySelectorAll("[data-ground]")];
      const levels = elements.map((element) => Math.round(element.getBoundingClientRect().bottom - origin.top));
      const screens = elements.map((element) => {
        const box = element.closest(".screen")!.getBoundingClientRect();
        return { top: box.top - origin.top, bottom: box.bottom - origin.top };
      });
      const endX = end.getBoundingClientRect().left - origin.left - 20;
      const furthest = origin.height - height;

      let d = "";
      let length = 0;
      keys = [];
      grounds = [];

      levels.forEach((level, index) => {
        const toLeft = index % 2 === 1;
        const isLast = index === levels.length - 1;
        const [near, far] = toLeft ? [right, left] : [left, right];
        const sign = toLeft ? 1 : -1;
        if (index === 0) {
          d = `M0 ${level}H${right - radius}`;
          length = right - radius;
          grounds.push({ element: elements[index], starts: 0 });
        } else {
          // Turn down off the previous stretch, drop, and turn onto this one.
          const drop = level - levels[index - 1] - 2 * radius;
          const across = isLast ? endX - (near + radius) : Math.abs(far - near) - 2 * radius;
          const sweep = toLeft ? 1 : 0;
          d += `a${radius} ${radius} 0 0 ${sweep} ${sign * radius} ${radius}v${drop}`;
          d += `a${radius} ${radius} 0 0 ${sweep} ${-sign * radius} ${radius}h${-sign * across}`;
          length += arc + drop;
          grounds.push({ element: elements[index], starts: length + arc / 2 });
          length += arc + across;
        }
        // Where the page locks, or for a page taller than the window, where its ground comes into view.
        const inView = Math.max(screens[index].top, level - height * 0.94);
        keys.push({
          scroll: Math.min(inView, furthest) - 2,
          length: isLast ? length : length + arc + Math.max(0, screens[index].bottom - level - radius),
        });
      });

      line.current?.setAttribute("d", d);
    };

    const target = () => {
      const last = keys.length - 1;
      const next = keys.findIndex((key) => key.scroll >= window.scrollY);
      const now =
        next === 0
          ? 0
          : next < 0
            ? last
            : next - 1 + (window.scrollY - keys[next - 1].scroll) / Math.max(1, keys[next].scroll - keys[next - 1].scroll);
      const up = window.scrollY < scrolled;
      scrolled = window.scrollY;
      reached = reduced.matches ? last : up ? Math.min(reached, now) : Math.max(reached, now);
      const from = Math.min(Math.floor(reached), last - 1);
      return keys[from].length + (keys[from + 1].length - keys[from].length) * (reached - from);
    };

    const tick = (now: number) => {
      const elapsed = last ? now - last : 16;
      last = now;
      const goal = target();
      const gap = goal - shown;
      const { fastest, ease } = gap < 0 ? REWIND : DRAW;
      shown =
        reduced.matches || Math.abs(gap) < 0.5
          ? goal
          : shown + Math.sign(gap) * Math.min(Math.abs(gap) * (1 - Math.exp(-elapsed / ease)), fastest * elapsed);
      line.current?.setAttribute("stroke-dasharray", `${shown} 99999`);
      for (const { element, starts } of grounds) {
        if (shown >= starts) element.setAttribute("data-inked", "");
        else if (gap < 0) element.removeAttribute("data-inked");
      }
      frame = shown === target() ? 0 : requestAnimationFrame(tick);
      if (!frame) last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Things move when details open or fonts load, not only with the window.
    const resized = new ResizeObserver(() => {
      measure();
      wake();
    });
    measure();
    resized.observe(page);
    page.querySelectorAll("[data-ground]").forEach((element) => resized.observe(element));
    page.setAttribute("data-ready", "");
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  return (
    <svg ref={svg} className="ink-line" aria-hidden="true">
      <path ref={line} strokeDasharray="0 99999" />
    </svg>
  );
}
