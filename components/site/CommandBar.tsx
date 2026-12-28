"use client";

import { useEffect, useRef, useState } from "react";
import { isPlaceholder, site } from "@/content/site";
import { useIsMac } from "./useIsMac";

type Item = { id: string; title: string; detail: string; group: string; words: string; href?: string };

const { groups } = site.search;

/** A link that isn't filled in yet leads to the contact section instead. */
const link = (id: keyof typeof site.links, words: string): Item => {
  const value = site.links[id];
  const href = id === "email" ? `mailto:${value}` : value;
  return isPlaceholder(value)
    ? { id: "contact", title: site.linkLabels[id], detail: "", group: groups.action, words }
    : { id, title: site.linkLabels[id], detail: "", group: groups.action, words, href };
};

const aboutWords = [
  site.about.line,
  ...[...site.about.facts, ...site.about.skills].flatMap((block) => [block.title, ...block.items]),
].join(" ");

const items: Item[] = [
  { id: site.short.id, title: site.short.title, detail: "", group: groups.section, words: "summary overview" },
  ...site.sections.map(({ id, title }) => ({ id, title, detail: "", group: groups.section, words: id === "about" ? aboutWords : "" })),
  ...site.jobs.map((job) => ({
    id: job.id,
    title: job.company,
    detail: job.role,
    group: groups.job,
    words: [job.place, job.dates, job.description, ...job.tools, ...Object.values(job.details)].join(" "),
  })),
  ...site.projects.map((project) => ({
    id: project.id,
    title: project.name,
    detail: project.date,
    group: groups.project,
    words: [project.description, ...project.tools, ...Object.values(project.details)].join(" "),
  })),
  link("resume", "cv pdf"),
  link("email", "contact message"),
  link("github", "code"),
  link("linkedin", "profile"),
];

function search(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return items;
  const matches = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  const byTitle = items.filter((item) => matches(item.title));
  const byContent = items.filter(
    (item) => !byTitle.includes(item) && matches(`${item.title} ${item.detail} ${item.group} ${item.words}`),
  );
  return [...byTitle, ...byContent];
}

/** The search button and the dialog it opens. Also opens with Cmd/Ctrl K and "/". */
export function CommandBar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const isMac = useIsMac();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (searchOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      const shortcut = (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !typing;
      if (!shortcut && !slash) return;
      event.preventDefault();
      setSearchOpen(slash || !searchOpen);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  function choose({ id, href }: Item) {
    setSearchOpen(false);
    if (href?.startsWith("mailto:")) window.location.href = href;
    else if (href) window.open(href, "_blank", "noopener");
    if (href) return;
    // Wait for the dialog to close and hand focus back before moving it.
    window.setTimeout(() => {
      const target = document.getElementById(id);
      const details = target?.querySelector("details");
      if (target?.tagName === "ARTICLE" && details) details.open = true;
      target?.scrollIntoView({ block: "start" });
      target?.querySelector<HTMLElement>("h2, summary")?.focus({ preventScroll: true });
    }, 50);
  }

  return (
    <>
      <button type="button" className="nav-link gap-2" onClick={() => setSearchOpen(true)}>
        {site.search.button}
        <kbd className="hidden font-sans text-muted md:inline">{isMac === null ? "" : isMac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        ref={dialog}
        className="command-bar"
        aria-label={site.search.title}
        onClose={() => setSearchOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSearchOpen(false);
        }}
      >
        {searchOpen && <SearchPanel onChoose={choose} />}
      </dialog>
    </>
  );
}

function SearchPanel({ onChoose }: { onChoose: (item: Item) => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const results = search(query);

  function move(index: number) {
    const next = (index + results.length) % results.length;
    setActive(next);
    list.current?.children[next]?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  return (
    <div className="p-5">
      <input
        autoFocus
        type="text"
        role="combobox"
        aria-label={site.search.title}
        aria-expanded={results.length > 0}
        aria-controls="search-results"
        aria-autocomplete="list"
        aria-activedescendant={results[active] ? `result-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={site.search.placeholder}
        className="field font-display text-2xl"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || results.length === 0) return;
          if (event.key === "ArrowDown") move(active + 1);
          else if (event.key === "ArrowUp") move(active - 1);
          else if (event.key === "Enter") onChoose(results[active]);
          else return;
          event.preventDefault();
        }}
      />
      <ul
        id="search-results"
        ref={list}
        role="listbox"
        aria-label={site.search.title}
        className="mt-3 max-h-[min(50vh,24rem)] overflow-y-auto"
      >
        {results.map((item, index) => (
          <li
            key={`${item.group}-${item.title}`}
            id={`result-${index}`}
            role="option"
            aria-selected={index === active}
            className="search-result"
            onPointerMove={() => setActive(index)}
            onClick={() => onChoose(item)}
          >
            <span className="font-display text-xl leading-tight">{item.title}</span>
            <span className="hidden text-sm text-muted sm:inline">{item.detail}</span>
            <span className="ml-auto text-sm text-muted">{item.group}</span>
          </li>
        ))}
      </ul>
      <div role="status">
        {results.length === 0 && (
          <div className="px-3 pb-6 text-center">
            <p className="font-display text-2xl">{site.search.empty}</p>
            <p className="mt-1 text-muted">{site.search.emptyHint}</p>
          </div>
        )}
      </div>
      <p className="mt-3 hidden border-t border-hairline pt-3 text-xs text-muted sm:block">
        {site.search.hint}
      </p>
    </div>
  );
}
