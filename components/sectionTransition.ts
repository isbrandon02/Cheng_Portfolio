import { flushSync } from "react-dom";
import { sidebarFolders, type PortfolioFolderId } from "@/data/portfolio";

export type SectionTransitionKind = "forward" | "backward" | "fade";

const sectionColors: Record<PortfolioFolderId, string> = {
  home: "#b2677b",
  "about-me": "#b7a8c9",
  experience: "#93a9c4",
  hackathons: "#c98aa0",
  projects: "#8fbda9",
};

type TransitionRun = {
  token: number;
  finish: () => void;
};

let activeRun: TransitionRun | null = null;
let tokenCounter = 0;

const folderOrder = sidebarFolders.map((folder) => folder.id);

export function sectionIndex(folder: PortfolioFolderId) {
  return folderOrder.indexOf(folder);
}

export function transitionKind(
  from: PortfolioFolderId,
  to: PortfolioFolderId,
  fromSearch: boolean,
): SectionTransitionKind {
  if (fromSearch) return "fade";
  const distance = sectionIndex(to) - sectionIndex(from);
  if (Math.abs(distance) > 1) return "fade";
  return distance < 0 ? "backward" : "forward";
}

export function transitionDuration(kind: SectionTransitionKind) {
  return kind === "fade" ? 150 : 350;
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function supportsViewTransitions() {
  return typeof document.startViewTransition === "function";
}

/** Ends the transition that is currently playing, leaving its destination in place. */
export function finishActiveTransition() {
  activeRun?.finish();
  activeRun = null;
}

function setTransitionAttributes(kind: SectionTransitionKind, duration: number, to: PortfolioFolderId, origin: { x: number; y: number }) {
  const root = document.documentElement;
  root.dataset.pageTransition = kind;
  root.style.setProperty("--transition-duration", `${duration}ms`);
  root.style.setProperty("--wash-color", sectionColors[to]);
  root.style.setProperty("--wash-x", `${origin.x}px`);
  root.style.setProperty("--wash-y", `${origin.y}px`);

  const maxX = Math.max(origin.x, window.innerWidth - origin.x);
  const maxY = Math.max(origin.y, window.innerHeight - origin.y);
  root.style.setProperty("--wash-radius", `${Math.ceil(Math.hypot(maxX, maxY))}px`);
}

function clearTransitionAttributes() {
  const root = document.documentElement;
  delete root.dataset.pageTransition;
  root.classList.remove("is-fallback-transition");
}

function createFallbackClone() {
  const main = document.getElementById("main-content");
  if (!main) return null;

  const rect = main.getBoundingClientRect();
  const clone = main.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.setAttribute("aria-hidden", "true");
  clone.inert = true;
  clone.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  clone.classList.add("page-transition-clone");
  clone.style.left = `${rect.left}px`;
  clone.style.top = `${rect.top}px`;
  clone.style.width = `${rect.width}px`;
  clone.style.height = `${rect.height}px`;

  const inner = clone.querySelector<HTMLElement>(".content-inner");
  if (inner) inner.style.transform = `translateX(${-main.scrollLeft}px)`;

  main.querySelectorAll<HTMLElement>(".folder-page").forEach((section, index) => {
    const copy = clone.querySelectorAll<HTMLElement>(".folder-page")[index];
    if (copy) copy.scrollTop = section.scrollTop;
  });

  document.body.appendChild(clone);
  return clone;
}

type RunOptions = {
  kind: SectionTransitionKind;
  to: PortfolioFolderId;
  origin: { x: number; y: number };
  update: () => void;
  onEnd: () => void;
};

export function runSectionTransition({ kind, to, origin, update, onEnd }: RunOptions) {
  finishActiveTransition();

  if (prefersReducedMotion()) {
    update();
    onEnd();
    return;
  }

  const token = ++tokenCounter;
  const duration = transitionDuration(kind);
  setTransitionAttributes(kind, duration, to, origin);
  document.documentElement.classList.add("is-section-transition");

  let finished = false;
  const complete = () => {
    if (finished) return;
    finished = true;
    if (activeRun?.token === token) {
      activeRun = null;
      document.documentElement.classList.remove("is-section-transition");
      clearTransitionAttributes();
    }
    onEnd();
  };

  if (supportsViewTransitions()) {
    const transition = document.startViewTransition(() => {
      flushSync(update);
    });
    activeRun = {
      token,
      finish: () => {
        transition.skipTransition();
        finished = true;
        if (activeRun?.token === token) activeRun = null;
      },
    };
    transition.finished.then(complete, complete);
    return;
  }

  // Browsers without the View Transitions API animate a snapshot of the outgoing page with CSS.
  const clone = createFallbackClone();
  flushSync(update);
  document.documentElement.classList.add("is-fallback-transition");
  document.getElementById("main-content")?.classList.add("is-fallback-entering");

  const timer = window.setTimeout(() => {
    clone?.remove();
    document.getElementById("main-content")?.classList.remove("is-fallback-entering");
    complete();
  }, duration);

  activeRun = {
    token,
    finish: () => {
      window.clearTimeout(timer);
      clone?.remove();
      document.getElementById("main-content")?.classList.remove("is-fallback-entering");
      finished = true;
      if (activeRun?.token === token) {
        activeRun = null;
        document.documentElement.classList.remove("is-section-transition");
        clearTransitionAttributes();
      }
    },
  };
}

export function sidebarItemOrigin(folder: PortfolioFolderId | null) {
  const mobile = window.innerWidth <= 900;
  const item = folder ? document.querySelector<HTMLElement>(`.folder-list a[href="#${folder}"]`) : null;
  const menuOpen = document.querySelector(".sidebar.is-menu-open");
  const source =
    folder === null
      ? document.getElementById("sidebar-search")
      : item && (!mobile || menuOpen)
        ? item
        : document.querySelector<HTMLElement>(".menu-button");
  const rect = source?.getBoundingClientRect();
  if (!rect || rect.width === 0) return { x: 0, y: window.innerHeight / 2 };
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
