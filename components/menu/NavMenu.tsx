"use client";

import { useRef, useState } from "react";
import { site } from "@/content/site";
import { useMenu } from "./MenuProvider";
import { useIsMac } from "./useIsMac";

export function NavMenu() {
  const [open, setOpen] = useState(false);
  const { setSearchOpen } = useMenu();
  const isMac = useIsMac();
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-hairline pb-4 text-[0.75rem] font-medium tracking-[0.12em] uppercase">
      <span className="mr-auto">{site.shortName}</span>
      <button
        type="button"
        className="nav-link md:hidden"
        ref={toggle}
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? site.ui.close : site.ui.menu}
      </button>
      <nav
        id="main-nav"
        aria-label={site.ui.navLabel}
        className={`${open ? "block" : "hidden"} order-last w-full md:order-none md:block md:w-auto`}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          setOpen(false);
          toggle.current?.focus();
        }}
      >
        <ul className="flex flex-col md:flex-row md:gap-7">
          {site.nav.map((item) => (
            <li key={item.id}>
              <a className="nav-link" href={`#${item.id}`} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <button type="button" className="nav-link gap-2" onClick={() => setSearchOpen(true)}>
        {site.search.button}
        <kbd className="hidden font-mono text-[0.7rem] font-normal tracking-normal text-muted normal-case md:inline">
          {isMac === null ? "" : isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
    </div>
  );
}
