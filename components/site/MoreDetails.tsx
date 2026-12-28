"use client";

import { useRef, type MouseEvent } from "react";
import { site, type Details, type Link } from "@/content/site";

type Props = { of: string; details: Details; tools: string[]; links?: Link[] };

export function MoreDetails({ of, details, tools, links }: Props) {
  const labels = site.detailLabels;
  const box = useRef<HTMLDetailsElement>(null);
  const slide = useRef<Animation>(null);

  /** Slides the box open or shut. Without scripts it still opens, just at once. */
  function toggle(event: MouseEvent<HTMLElement>) {
    const element = box.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();

    const from = element.offsetHeight;
    // A click while it is closing opens it again.
    const opening = !element.open || element.hasAttribute("data-closing");
    slide.current?.cancel();
    element.open = true;
    element.toggleAttribute("data-closing", !opening);
    const borders = element.offsetHeight - element.clientHeight;
    const to = opening ? element.offsetHeight : event.currentTarget.offsetHeight + borders;

    element.style.overflow = "hidden";
    slide.current = element.animate({ height: [`${from}px`, `${to}px`] }, { duration: 320, easing: "ease" });
    slide.current.onfinish = () => {
      element.open = opening;
      element.removeAttribute("data-closing");
      element.style.overflow = "";
    };
  }

  return (
    <details ref={box} className="more">
      <summary onClick={toggle}>
        <span>
          {labels.toggle}
          <span className="sr-only">: {of}</span>
        </span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 5.5l5 5 5-5" />
        </svg>
      </summary>
      <dl className="grid gap-3 pb-3 text-[0.95rem]">
        {(["built", "problem", "result"] as const).map((part) => (
          <div key={part}>
            <dt className="text-sm text-muted">{labels[part]}</dt>
            <dd>{details[part]}</dd>
          </div>
        ))}
        <div>
          <dt className="text-sm text-muted">{labels.tools}</dt>
          <dd>{tools.join(", ")}</dd>
        </div>
        {links && (
          <div>
            <dt className="text-sm text-muted">{labels.links}</dt>
            <dd className="flex flex-wrap gap-x-5">
              {links.map(({ label, href }) => (
                <a key={href} className="text-link" href={href} target="_blank" rel="noreferrer">
                  {label}
                  <span className="sr-only">: {of}</span>
                </a>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </details>
  );
}
