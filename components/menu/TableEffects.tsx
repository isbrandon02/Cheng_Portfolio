"use client";

import { useEffect } from "react";

/** Tells the CSS which sheet is being read (table color) and which are in view (lift). */
export function TableEffects() {
  useEffect(() => {
    const sheets = document.querySelectorAll<HTMLElement>("[data-sheet]");

    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.sheet;
          if (entry.isIntersecting && id) document.documentElement.dataset.table = id;
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    const inView = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute("data-lifted", entry.isIntersecting);
      },
      { rootMargin: "0px 0px -20% 0px" },
    );

    for (const sheet of sheets) {
      reading.observe(sheet);
      inView.observe(sheet);
    }
    return () => {
      reading.disconnect();
      inView.disconnect();
    };
  }, []);

  return null;
}
