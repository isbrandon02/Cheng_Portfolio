"use client";

import { useEffect, useRef, useState } from "react";
import { isPlaceholder, site, type DishSection } from "@/content/site";
import { dishButtonId } from "./Dish";
import { useMenu } from "./MenuProvider";

type Target =
  | { kind: "element"; id: string }
  | { kind: "dish"; section: DishSection; id: string }
  | { kind: "link"; href: string };

type Item = { id: string; title: string; detail: string; group: string; words: string; target: Target };

const { groups, actions } = site.search;

/** A link that isn't filled in yet leads to the order form instead. */
const linkOrForm = (value: string, href = value): Target =>
  isPlaceholder(value) ? { kind: "element", id: "order-name" } : { kind: "link", href };

const items: Item[] = [
  ...site.nav.map(({ id, label }) => ({
    id,
    title: label,
    detail: site[id as "about"].heading.subtitle,
    group: groups.section,
    words: site[id as "about"].heading.zh,
    target: { kind: "element" as const, id: `${id}-title` },
  })),
  ...site.experience.courses.map((course) => ({
    id: course.id,
    title: course.company,
    detail: course.role,
    group: groups.experience,
    words: [course.course, course.dates, course.description, ...course.tools, ...Object.values(course.ticket)].join(" "),
    target: { kind: "dish" as const, section: "experience" as const, id: course.id },
  })),
  ...site.projects.items.map((project) => ({
    id: project.id,
    title: project.name,
    detail: project.date,
    group: groups.projects,
    words: [project.code, project.description, ...project.tools, ...Object.values(project.ticket)].join(" "),
    target: { kind: "dish" as const, section: "projects" as const, id: project.id },
  })),
  { id: "resume", title: actions.resume, detail: "", group: groups.action, words: "cv pdf", target: linkOrForm(site.links.resume) },
  { id: "email", title: actions.email, detail: "", group: groups.action, words: "contact message", target: linkOrForm(site.links.email, `mailto:${site.links.email}`) },
  { id: "github", title: actions.github, detail: "", group: groups.action, words: "code", target: { kind: "link", href: site.links.github } },
  { id: "linkedin", title: actions.linkedin, detail: "", group: groups.action, words: "profile", target: { kind: "link", href: site.links.linkedin } },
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

export function CommandBar() {
  const { searchOpen, setSearchOpen, setDish } = useMenu();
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
  }, [searchOpen, setSearchOpen]);

  function choose({ title, target }: Item) {
    setSearchOpen(false);
    if (target.kind === "link") {
      if (target.href.startsWith("mailto:")) window.location.href = target.href;
      else window.open(target.href, "_blank", "noopener");
      return;
    }
    if (target.kind === "dish") setDish(target.section, target.id, title, true);
    // Let the dialog close and the drawers settle, so the page isn't moving while it scrolls.
    window.setTimeout(() => {
      const id = target.kind === "dish" ? dishButtonId(target.id) : target.id;
      const element = document.getElementById(id);
      (element?.closest(target.kind === "dish" ? "article" : "[data-sheet]") ?? element)?.scrollIntoView({
        block: "start",
      });
      element?.focus({ preventScroll: true });
    }, 240);
  }

  return (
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
        aria-activedescendant={results[active] ? `result-${results[active].id}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={site.search.placeholder}
        className="order-field font-display text-2xl"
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
            key={item.id}
            id={`result-${item.id}`}
            role="option"
            aria-selected={index === active}
            className="search-result"
            onPointerMove={() => setActive(index)}
            onClick={() => onChoose(item)}
          >
            <span className="font-display text-xl leading-tight">{item.title}</span>
            <span className="hidden text-sm text-muted sm:inline">{item.detail}</span>
            <span className="mono-label ml-auto text-muted">{item.group}</span>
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
      <p className="mt-3 hidden border-t border-dashed border-dash pt-3 font-mono text-[0.7rem] text-muted sm:block">
        {site.search.hint}
      </p>
    </div>
  );
}
