"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SearchIcon } from "./icons";

type Phase = "typing" | "suggest" | "leaving";
type Box = { left: number; top: number; width: number; height: number };

const TYPE_START = 220;
const TYPE_DURATION = 700;
const SUGGEST_HOLD = 450;
const LEAVE_DURATION = 340;

function toBox(rect: DOMRect): Box {
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

function searchBoxTarget(): Box | null {
  const target = document.getElementById("sidebar-search");
  if (!target || target.closest(".sidebar.is-collapsed")) return null;
  const rect = target.getBoundingClientRect();
  if (rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) return null;
  return toBox(rect);
}

export default function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [url] = useState(() => window.location.host);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [flight, setFlight] = useState<{ from: Box; to: Box; landed: boolean } | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timers: number[] = [];
    const step = Math.max(25, Math.min(60, TYPE_DURATION / url.length));
    for (let index = 1; index <= url.length; index += 1) {
      timers.push(window.setTimeout(() => setTyped(index), TYPE_START + step * index));
    }
    const typedAt = TYPE_START + step * url.length + 120;
    timers.push(window.setTimeout(() => setPhase("suggest"), typedAt));
    timers.push(
      window.setTimeout(() => {
        const bar = barRef.current;
        const to = searchBoxTarget();
        if (bar && to) {
          setFlight({ from: toBox(bar.getBoundingClientRect()), to, landed: false });
          requestAnimationFrame(() =>
            requestAnimationFrame(() => setFlight((current) => (current ? { ...current, landed: true } : current))),
          );
        }
        setPhase("leaving");
      }, typedAt + SUGGEST_HOLD),
    );
    timers.push(window.setTimeout(onDone, typedAt + SUGGEST_HOLD + LEAVE_DURATION));

    const skip = () => onDone();
    window.addEventListener("pointerdown", skip, true);
    window.addEventListener("keydown", skip, true);
    window.addEventListener("wheel", skip, { capture: true, passive: true });
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener("pointerdown", skip, true);
      window.removeEventListener("keydown", skip, true);
      window.removeEventListener("wheel", skip, true);
    };
  }, [onDone, url]);

  const box = flight ? (flight.landed ? flight.to : flight.from) : null;
  const barStyle: CSSProperties | undefined = box
    ? { position: "fixed", left: box.left, top: box.top, width: box.width, height: box.height, margin: 0 }
    : undefined;
  const layerStyle = flight ? ({ "--land-height": `${flight.to.height}px` } as CSSProperties) : undefined;

  return (
    <div
      aria-hidden="true"
      className={`intro-layer is-${phase}${flight ? " is-flying" : ""}${flight?.landed ? " is-landed" : ""}`}
      style={layerStyle}
    >
      <div className="intro-backdrop" />
      <div className="palette intro-bar" ref={barRef} style={barStyle}>
        <div className="palette-input-row">
          <SearchIcon />
          <span className="intro-typed">
            {url.slice(0, typed)}
            <span className="intro-caret" />
          </span>
          <span className="intro-placeholder">Search my work</span>
        </div>
        <ul className="palette-results">
          <li className={`palette-item${phase !== "typing" ? " is-selected" : ""}`}>
            <span className="palette-glyph tab-glyph-about">B</span>
            <span className="palette-text">
              <span className="palette-title">{url}</span>
              <span className="palette-subtitle">Brandon Cheng · Portfolio</span>
            </span>
            <span className="palette-hint">Open ↵</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
