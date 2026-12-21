"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

export type PeekContent = {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  bullets: string[];
  technologies: string;
  links: { label: string; href: string }[];
};

type PeekProps = {
  content: PeekContent;
  origin: { x: number; y: number };
  onClose: () => void;
  onOpenSection: () => void;
};

export default function Peek({ content, origin, onClose, onOpenSection }: PeekProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = dialogRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.transformOrigin = `${origin.x - rect.left}px ${origin.y - rect.top}px`;
  }, [origin]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = () =>
      [...dialog.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];

    focusable()[0]?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({ preventScroll: true });
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="peek-layer">
      <button className="peek-backdrop" type="button" aria-label="Close preview" onClick={onClose} />
      <div
        aria-labelledby="peek-title"
        aria-modal="true"
        className="peek-card"
        ref={dialogRef}
        role="dialog"
      >
        <div className="peek-top">
          <div>
            <h2 id="peek-title">{content.title}</h2>
            {content.subtitle ? <p className="peek-subtitle">{content.subtitle}</p> : null}
          </div>
          <button className="peek-close" type="button" onClick={onClose} aria-label="Close preview">
            ×
          </button>
        </div>
        <p className="peek-summary">{content.summary}</p>
        {content.bullets.length > 0 ? (
          <ul className="peek-bullets">
            {content.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        ) : null}
        <ul className="tech-pills">
          {content.technologies.split(" · ").map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="peek-links">
          {content.links.map((link) => (
            <a className="site-link" href={link.href} key={link.href} rel="noreferrer" target="_blank">
              {link.label}
              <span aria-hidden="true">↗</span>
            </a>
          ))}
          <button className="peek-open" type="button" onClick={onOpenSection}>
            Open section
          </button>
        </div>
      </div>
    </div>
  );
}
