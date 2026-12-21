"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { PortfolioTabId } from "@/data/portfolio";
import { LinkIcon, SearchIcon } from "./icons";
import { queryTokens, search, type SearchItem } from "./searchIndex";
import { useShortcutLabel } from "./useShortcutLabel";

type CommandPaletteProps = {
  onClose: () => void;
  onNavigate: (tab: PortfolioTabId) => void;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(text: string, tokens: string[]): ReactNode {
  if (tokens.length === 0) return text;
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  return text.split(pattern).map((part, index) =>
    index % 2 === 1 ? <mark key={index}>{part}</mark> : part,
  );
}

function ResultGlyph({ glyph }: { glyph: SearchItem["glyph"] }) {
  if (glyph.kind === "tab") {
    return (
      <span className={`palette-glyph tab-glyph-${glyph.tab}`} aria-hidden="true">
        {glyph.tab.slice(0, 1).toUpperCase()}
      </span>
    );
  }
  if (glyph.kind === "folder") {
    return (
      <span className="palette-glyph is-folder" aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <path d="M2.2 4.4h3.3l1.1 1.2h7.2v6.3a1 1 0 0 1-1 1H3.2a1 1 0 0 1-1-1V4.4Z" fill="currentColor" />
        </svg>
      </span>
    );
  }
  return (
    <span className="palette-glyph is-action" aria-hidden="true">
      <LinkIcon name={glyph.name} />
    </span>
  );
}

export default function CommandPalette({ onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const shortcut = useShortcutLabel();

  const results = useMemo(() => search(query), [query]);
  const tokens = useMemo(() => queryTokens(query), [query]);
  const active = results[selected];

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${selected}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const run = (item: SearchItem | undefined) => {
    if (!item) return;
    const { action } = item;
    if (action.type === "section") {
      onNavigate(action.tab);
      return;
    }
    onClose();
    if (action.newTab) window.open(action.href, "_blank", "noopener,noreferrer");
    else window.location.assign(action.href);
  };

  const move = (delta: number) => {
    if (results.length === 0) return;
    setSelected((index) => (index + delta + results.length) % results.length);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown" || (event.key === "n" && event.ctrlKey)) {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp" || (event.key === "p" && event.ctrlKey)) {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home" && results.length) {
      event.preventDefault();
      setSelected(0);
    } else if (event.key === "End" && results.length) {
      event.preventDefault();
      setSelected(results.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(active?.item);
    } else if (event.key === "Tab") {
      event.preventDefault();
      move(event.shiftKey ? -1 : 1);
    }
  };

  const heading = query.trim()
    ? `${results.length} ${results.length === 1 ? "result" : "results"}`
    : "Suggestions";

  return (
    <div className="palette-layer" onKeyDown={onKeyDown}>
      <button className="palette-backdrop" type="button" aria-label="Close search" tabIndex={-1} onClick={onClose} />
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search my work">
        <div className="palette-input-row">
          <SearchIcon />
          <input
            aria-activedescendant={active ? `palette-option-${active.item.id}` : undefined}
            aria-autocomplete="list"
            aria-controls="palette-results"
            aria-expanded="true"
            aria-label="Search my work"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="palette-input"
            enterKeyHint="go"
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            placeholder="Search my work"
            ref={inputRef}
            role="combobox"
            spellCheck={false}
            type="search"
            value={query}
          />
          {shortcut ? (
            <kbd className="palette-esc">esc</kbd>
          ) : (
            <button className="palette-cancel" type="button" onClick={onClose}>
              Cancel
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <p className="palette-heading" aria-hidden="true">{heading}</p>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {query.trim() ? (results.length ? heading : `No results for ${query.trim()}`) : ""}
        </p>

        {results.length === 0 ? (
          <p className="palette-empty">
            No results for “{query.trim()}”
          </p>
        ) : null}

        <ul aria-label={heading} className="palette-results" id="palette-results" ref={listRef} role="listbox">
          {results.map(({ item, snippet }, index) => {
            const isSelected = index === selected;
            return (
              <li
                aria-selected={isSelected}
                className={`palette-item${isSelected ? " is-selected" : ""}`}
                data-index={index}
                id={`palette-option-${item.id}`}
                key={item.id}
                onClick={() => run(item)}
                onMouseMove={() => {
                  if (!isSelected) setSelected(index);
                }}
                role="option"
              >
                <ResultGlyph glyph={item.glyph} />
                <span className="palette-text">
                  <span className="palette-title">{highlight(item.title, tokens)}</span>
                  <span className="palette-subtitle">{highlight(snippet ?? item.subtitle, tokens)}</span>
                </span>
                <span className="palette-hint">
                  {isSelected && shortcut ? (item.action.type === "section" ? "Jump to ↵" : "Open ↵") : item.group}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
