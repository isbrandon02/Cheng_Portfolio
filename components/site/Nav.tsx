"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { CommandBar } from "./CommandBar";

/** Stays at the top of every page and marks the one on screen. */
export function Nav() {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    // A page is current while it crosses the middle of the window.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll(".screen").forEach((screen) => observer.observe(screen));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="site-nav">
      <div className="wrap">
        <div className="flex items-center justify-between bg-paper py-3 text-[0.8rem] md:text-[0.95rem]">
          <nav aria-label={site.ui.navLabel}>
            <ul className="flex gap-x-3 md:gap-x-7">
              {site.sections.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`} className="nav-link" aria-current={current === id ? "true" : undefined}>
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <CommandBar />
        </div>
      </div>
    </header>
  );
}
