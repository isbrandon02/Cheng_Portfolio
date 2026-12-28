"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { site } from "@/content/site";
import { Heading } from "./Heading";
import { MoreDetails } from "./MoreDetails";
import { Sketch } from "./Sketch";

const { jobs } = site;

/**
 * Jobs side by side, newest first, in a strip that swipes natively. The page's line is the ground
 * under the strip and stays still, so the cities travel along it.
 */
export function Experience({ title }: { title: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  /** The oldest job reached so far. Drawings up to it have been drawn. */
  const [furthest, setFurthest] = useState(0);

  const go = (to: number) => {
    const element = strip.current;
    if (element && jobs[to]) element.scrollTo({ left: to * element.clientWidth });
  };

  function onScroll() {
    const element = strip.current;
    if (!element) return;
    const now = Math.round(element.scrollLeft / element.clientWidth);
    setIndex(now);
    setFurthest((before) => Math.max(before, now));
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || event.metaKey || event.altKey || event.ctrlKey) return;
    event.preventDefault();
    go(index + step);
  }

  const arrow = (step: 1 | -1) => {
    const job = jobs[index + step];
    const label = step === 1 ? site.ui.older : site.ui.newer;
    return (
      <button
        type="button"
        className="arrow"
        aria-label={job ? `${label}: ${job.company}` : label}
        aria-disabled={!job}
        onClick={() => go(index + step)}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true" className={step === -1 ? "-scale-x-100" : undefined}>
          <path d="M3 16H28M19 7l9 9-9 9" />
        </svg>
      </button>
    );
  };

  return (
    <div className="wrap" data-ground onKeyDown={onKeyDown}>
      <div className="flex items-center justify-between">
        <Heading>{title}</Heading>
        <div className="flex items-center gap-1">
          <p className="mr-2 text-sm text-muted tabular-nums" aria-live="polite">
            <span className="sr-only">{jobs[index].company}, </span>
            {index + 1} / {jobs.length}
          </p>
          {arrow(-1)}
          {arrow(1)}
        </div>
      </div>
      <div ref={strip} className="strip" onScroll={onScroll}>
        {jobs.map((job, i) => (
          <article key={job.id} id={job.id} className="job" data-art data-seen={i <= furthest ? "" : undefined}>
            <div className="min-[900px]:pb-8">
              <p className="text-sm text-muted">{job.place}</p>
              <h3 className="mt-1 font-display text-[2.1rem] leading-tight md:text-[2.9rem]">{job.company}</h3>
              <p className="mt-1">
                {job.role} <span className="whitespace-nowrap text-muted">{job.dates}</span>
              </p>
              <p className="mt-3 max-w-[36em] text-pretty">{job.description}</p>
              <MoreDetails of={job.company} details={job.details} tools={job.tools} />
            </div>
            <Sketch of={job.id} label={job.drawing} />
          </article>
        ))}
      </div>
    </div>
  );
}
