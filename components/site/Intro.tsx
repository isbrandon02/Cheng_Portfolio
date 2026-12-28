"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Heading } from "./Heading";

type Props = { links: { id: string; label: string; href: string; target?: string; rel?: string }[] };

const { short } = site;

/**
 * The name, with the short version of everything one swipe to its right. Both stand on the line, which
 * moves down to make room for the taller one.
 */
export function Intro({ links }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  function fit() {
    if (!strip.current || !name.current || !summary.current) return;
    const { scrollLeft, clientWidth } = strip.current;
    const across = Math.min(1, Math.max(0, scrollLeft / clientWidth));
    const from = name.current.offsetHeight;
    strip.current.style.setProperty("--height", `${from + (summary.current.offsetHeight - from) * across}px`);
    setOpen(across > 0.5);
  }

  useEffect(() => {
    const resized = new ResizeObserver(fit);
    resized.observe(name.current!);
    resized.observe(summary.current!);
    return () => resized.disconnect();
  }, []);

  return (
    <>
      <div className="flow-root" data-ground>
        <div ref={strip} className="strip intro" onScroll={fit}>
          <div ref={name}>
            <div className="wrap pb-7 md:pb-10">
              <h1 className="-ml-[0.04em] font-display text-[clamp(4rem,11.6vw,10.5rem)] leading-[0.86] font-light tracking-[-0.035em]">
                {site.name}
              </h1>
            </div>
          </div>
          {/* No height of its own, so it doesn't stretch the strip until it is swiped to. */}
          <div id={short.id} className="h-0 min-h-full overflow-hidden" inert={!open}>
            <div ref={summary} className="wrap pb-8 md:pb-10">
              <div className="flex flex-wrap items-center justify-between gap-x-10">
                <Heading>{short.title}</Heading>
                <ul className="flex gap-x-6">
                  {links.map(({ id, label, ...link }) => (
                    <li key={id}>
                      <a className="text-link" {...link}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 grid gap-x-16 gap-y-6 md:mt-8 md:grid-cols-3">
                <ul className="md:col-span-2">
                  {site.jobs.map((job) => (
                    <li key={job.id} className="border-t border-hairline py-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <h3 className="font-display text-2xl">{job.company}</h3>
                        <p className="text-sm text-muted">{job.dates}</p>
                      </div>
                      <p className="text-[0.95rem] text-pretty">
                        <span className="text-muted">{job.role}.</span> {job.short}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="grid content-start gap-y-3 text-[0.95rem]">
                  {short.blocks.map((block) => (
                    <div key={block.title} className="border-t border-hairline pt-3">
                      <h3 className="font-display text-2xl">{block.title}</h3>
                      {block.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap relative flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pt-5">
        <p className="font-medium">{site.intro.role}</p>
        <button
          type="button"
          className="turn"
          onClick={() => strip.current?.scrollTo({ left: open ? 0 : strip.current.clientWidth })}
        >
          {open ? short.back : short.title}
          <svg viewBox="0 0 32 32" aria-hidden="true" className={open ? "order-first -scale-x-100" : undefined}>
            <path d="M3 16H28M19 7l9 9-9 9" />
          </svg>
        </button>
      </div>
    </>
  );
}
