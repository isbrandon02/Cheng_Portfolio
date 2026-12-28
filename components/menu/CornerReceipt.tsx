"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { useMenu } from "./MenuProvider";

/** Appears once something has been opened, and stays folded until asked for. */
export function CornerReceipt() {
  const { opened } = useMenu();
  const [expanded, setExpanded] = useState(false);
  if (opened.length === 0) return null;

  return (
    <aside className="corner-receipt" aria-label={site.receipt.title}>
      <button
        type="button"
        className="mono-label flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 px-4"
        aria-expanded={expanded}
        aria-controls="receipt-lines"
        onClick={() => setExpanded(!expanded)}
      >
        <span>{site.receipt.title}</span>
        <span className="text-accent">{opened.length}</span>
      </button>
      <div id="receipt-lines" hidden={!expanded} className="px-4 pb-4">
        <ul className="max-h-48 overflow-y-auto border-t border-dashed border-dash py-3 font-mono text-[0.8rem] leading-6">
          {opened.map((entry) => (
            <li key={entry.id}>
              {entry.count}x {entry.name}
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-dashed border-dash pt-3 font-mono text-[0.8rem]">
          <span>{site.receipt.total}</span>
          <a href="#contact" className="text-accent underline underline-offset-4" onClick={() => setExpanded(false)}>
            {site.receipt.cta}
          </a>
        </p>
      </div>
    </aside>
  );
}
