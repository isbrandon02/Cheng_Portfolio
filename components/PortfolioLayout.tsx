"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import {
  experiences,
  hackathonEntries,
  isPortfolioTabId,
  portfolioTabs,
  projectEntries,
  sidebarFolders,
  type PortfolioFolderId,
  type PortfolioTabId,
} from "@/data/portfolio";
import CommandPalette from "./CommandPalette";
import IntroOverlay from "./IntroOverlay";
import Peek, { type PeekContent } from "./Peek";
import PortfolioContent from "./PortfolioContent";
import Sidebar from "./Sidebar";

const SCROLL_KEYS = new Set(["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "]);

function shouldPlayIntro() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Restores focus, showing the focus ring only if the visitor was using the keyboard. */
function restoreFocus(element: HTMLElement | null, focusVisible: boolean) {
  element?.focus({ focusVisible, preventScroll: true } as FocusOptions);
}

function folderForTab(tab: PortfolioTabId): PortfolioFolderId {
  return portfolioTabs.find((item) => item.id === tab)?.folderId ?? "home";
}

const folderPages: Record<PortfolioFolderId, string> = {
  home: "home-page",
  "about-me": "about-page",
  experience: "experience",
  hackathons: "hackathons",
  projects: "projects",
};

function isFolderId(value: string): value is PortfolioFolderId {
  return sidebarFolders.some((folder) => folder.id === value);
}

function peekContent(id: PortfolioTabId): PeekContent | null {
  const experience = experiences.find((entry) => entry.id === id);
  if (experience) {
    return {
      id,
      title: experience.company,
      subtitle: `${experience.role} · ${experience.date}`,
      summary: experience.impact,
      bullets: [...experience.contributions],
      technologies: experience.technologies,
      links: [{ label: `${experience.company} website`, href: experience.website }],
    };
  }

  const hackathon = hackathonEntries.find((entry) => entry.id === id);
  if (hackathon) {
    return {
      id,
      title: hackathon.name,
      subtitle: hackathon.date,
      summary: hackathon.description,
      bullets: [],
      technologies: hackathon.technologies,
      links: [],
    };
  }

  const project = projectEntries.find((entry) => entry.id === id);
  if (!project) return null;
  return {
    id,
    title: project.name,
    subtitle: project.date,
    summary: project.description,
    bullets: [],
    technologies: project.technologies,
    links: [],
  };
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export default function PortfolioLayout() {
  const [activeFolder, setActiveFolder] = useState<PortfolioFolderId>("home");
  const [openExperienceId, setOpenExperienceId] = useState<(typeof experiences)[number]["id"] | null>("paypal");
  const [highlightedRow, setHighlightedRow] = useState<PortfolioTabId | null>(null);
  const [highlightKey, setHighlightKey] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [peek, setPeek] = useState<{
    content: PeekContent;
    origin: { x: number; y: number };
  } | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef({ page: 0, window: 0 });
  const historyRef = useRef<string[]>(["home"]);
  const historyIndexRef = useRef(0);
  const peekOpenRef = useRef(false);
  const pendingSectionRef = useRef<PortfolioTabId | null>(null);
  const paletteReturnRef = useRef<HTMLElement | null>(null);
  const paletteByPointerRef = useRef(false);
  const peekByPointerRef = useRef(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [intro, setIntro] = useState(false);
  const activeFolderRef = useRef<PortfolioFolderId>("home");
  const snapRestoreRef = useRef(0);
  const highlightTimerRef = useRef(0);

  const flashRow = (tab: PortfolioTabId) => {
    setHighlightedRow(tab);
    setHighlightKey((key) => key + 1);
    window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlightedRow(null), 1800);
  };

  const scrollElementToStart = (element: HTMLElement, behavior: ScrollBehavior) => {
    const main = document.getElementById("main-content");
    if (main && window.innerWidth > 900 && getComputedStyle(main).overflowY !== "visible") {
      const top = element.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
      main.scrollTo({ top, behavior });
    } else {
      element.scrollIntoView({ behavior, block: "start" });
    }
  };

  const scrollToFolderPage = (
    folder: PortfolioFolderId,
    behavior: ScrollBehavior = scrollBehavior(),
    updateHash = true,
  ) => {
    activeFolderRef.current = folder;
    setActiveFolder(folder);
    const page = document.getElementById(folderPages[folder]);
    if (page) scrollElementToStart(page, behavior);
    if (updateHash) window.history.replaceState(null, "", `#${folder}`);
  };

  const scrollToTab = (
    tab: PortfolioTabId,
    updateHash = true,
    highlight = true,
    behavior: ScrollBehavior = scrollBehavior(),
  ) => {
    const folder = folderForTab(tab);
    const experience = experiences.find((entry) => entry.id === tab);
    if (experience) setOpenExperienceId(experience.id);
    scrollToFolderPage(folder, behavior, false);
    if (highlight && !experience) flashRow(tab);

    // Search results jump to their card when it would otherwise sit outside the visible area.
    const card = document.getElementById(tab);
    const page = document.getElementById(folderPages[folder]);
    if (card && page && card !== page && tab !== "about") {
      const main = document.getElementById("main-content");
      const desktop = window.innerWidth > 900 && main && getComputedStyle(main).overflowY !== "visible";
      const viewTop = desktop && main ? main.getBoundingClientRect().top : window.innerWidth <= 900 ? 94 : 0;
      const viewBottom = desktop && main ? main.getBoundingClientRect().bottom : window.innerHeight;
      const pageTop = page.getBoundingClientRect().top;
      const cardRect = card.getBoundingClientRect();
      const offsetWithinPage = cardRect.top - pageTop;
      const projectedTop = viewTop + offsetWithinPage;
      const projectedBottom = projectedTop + cardRect.height;
      if (projectedTop < viewTop || projectedBottom > viewBottom) {
        const targetTop = cardRect.top - viewTop - 24;
        if (desktop && main) main.scrollTo({ top: main.scrollTop + targetTop, behavior });
        else window.scrollTo({ top: window.scrollY + targetTop, behavior });
      }
    }

    if (updateHash) window.history.replaceState(null, "", `#${tab}`);
  };

  const toggleExperience = (id: (typeof experiences)[number]["id"]) => {
    setOpenExperienceId((current) => (current === id ? null : id));
  };

  const openExperience = (id: (typeof experiences)[number]["id"]) => {
    scrollToTab(id);
  };

  const scrollToTabAfterLayout = (tab: PortfolioTabId) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => scrollToTab(tab));
    });
  };

  useEffect(() => {
    const main = document.getElementById("main-content");

    const updateActiveSection = () => {
      if (peekOpenRef.current) return;
      const mainTop = window.innerWidth > 900 ? main?.getBoundingClientRect().top ?? 0 : 0;
      const viewport = window.innerWidth > 900 && main ? main.clientHeight : window.innerHeight;
      const line = mainTop + viewport * 0.34;
      let current: PortfolioFolderId = "home";

      for (const folder of sidebarFolders) {
        const element = document.getElementById(folderPages[folder.id]);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= line) current = folder.id;
      }

      if (current !== activeFolderRef.current) {
        activeFolderRef.current = current;
        setActiveFolder(current);
      }

      const hash = window.location.hash.slice(1);
      const hashFolder = isPortfolioTabId(hash) ? folderForTab(hash) : isFolderId(hash) ? hash : null;
      if (hashFolder !== current) {
        window.history.replaceState(null, "", `#${current}`);
      }
    };

    const hash = window.location.hash.slice(1);
    const initialFrame = requestAnimationFrame(() => {
      if (isPortfolioTabId(hash)) {
        scrollToTab(hash, false, true, "instant");
        historyRef.current = [hash];
      } else if (isFolderId(hash)) {
        scrollToFolderPage(hash, "instant");
      }
    });

    const keepWindowAtTop = () => {
      // Desktop scrolls only inside the card; undo any shift of the page behind it.
      if (window.innerWidth > 900 && (window.scrollX !== 0 || window.scrollY !== 0)) {
        window.scrollTo({ left: 0, top: 0, behavior: "instant" });
      }
    };

    main?.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("scroll", keepWindowAtTop, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      cancelAnimationFrame(initialFrame);
      main?.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("scroll", keepWindowAtTop);
      window.removeEventListener("resize", updateActiveSection);
    };
    // Initial hash scroll and scroll spy only need to bind once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!peek) return;
    const page = document.getElementById("main-content");
    const pageOverflow = page?.style.overflow ?? "";
    const bodyOverflow = document.body.style.overflow;
    const bodyPosition = document.body.style.position;
    const bodyTop = document.body.style.top;
    const bodyWidth = document.body.style.width;
    const lockWindow = window.matchMedia("(max-width: 900px)").matches;
    const windowY = scrollRef.current.window;

    if (page) page.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (lockWindow) {
      document.body.style.position = "fixed";
      document.body.style.top = `-${windowY}px`;
      document.body.style.width = "100%";
    }

    return () => {
      if (page) page.style.overflow = pageOverflow;
      document.body.style.overflow = bodyOverflow;
      document.body.style.position = bodyPosition;
      document.body.style.top = bodyTop;
      document.body.style.width = bodyWidth;
      if (page) page.scrollTop = scrollRef.current.page;
      window.scrollTo(0, scrollRef.current.window);
      const pending = pendingSectionRef.current;
      pendingSectionRef.current = null;
      if (pending) scrollToTab(pending);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peek]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (shouldPlayIntro()) setIntro(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      if (peekOpenRef.current) return;
      setPaletteOpen((open) => {
        if (!open) {
          paletteReturnRef.current = document.activeElement as HTMLElement | null;
          paletteByPointerRef.current = false;
        }
        return !open;
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    // On desktop only the card scrolls. Scroll the card directly for scrolling keys,
    // wherever focus is, so the keys never move the page behind the card.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!SCROLL_KEYS.has(event.key)) return;
      if (peekOpenRef.current || document.querySelector(".palette-layer, .intro-layer")) return;
      const main = document.getElementById("main-content");
      if (!main || getComputedStyle(main).overflowY === "visible") return;
      const active = document.activeElement;
      if (active?.closest("input, textarea, select, [contenteditable='true']")) return;
      // Space activates a focused button or link.
      if (event.key === " " && active?.closest("button, a, [role='button']")) return;

      const page = main.clientHeight;
      const up = event.key === "ArrowUp" || event.key === "PageUp" || (event.key === " " && event.shiftKey);
      let top: number;
      if (event.key === "Home") top = 0;
      else if (event.key === "End") top = main.scrollHeight;
      else {
        const distance =
          event.key === "ArrowUp" || event.key === "ArrowDown" ? 60 : event.key === " " ? page * 0.9 : page - 40;
        top = main.scrollTop + (up ? -distance : distance);
      }
      event.preventDefault();
      // Scroll snap would pull small keyboard steps back to the section start,
      // so pause it while the keyboard scrolls and restore it once scrolling stops.
      main.style.scrollSnapType = "none";
      window.clearTimeout(snapRestoreRef.current);
      snapRestoreRef.current = window.setTimeout(() => {
        main.style.removeProperty("scroll-snap-type");
      }, 600);
      main.scrollTo({ top, behavior: "instant" });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(snapRestoreRef.current);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (isPortfolioTabId(hash)) scrollToTab(hash, false);
      else if (isFolderId(hash)) scrollToFolderPage(hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToTab = (tab: PortfolioTabId) => {
    const menuWasOpen = menuOpen;
    setMenuOpen(false);
    if (menuWasOpen) scrollToTabAfterLayout(tab);
    else scrollToTab(tab);
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    if (next[next.length - 1] !== tab) {
      next.push(tab);
      historyRef.current = next;
      historyIndexRef.current = next.length - 1;
    }
  };

  const goToFolder = (folder: PortfolioFolderId) => {
    const menuWasOpen = menuOpen;
    setMenuOpen(false);
    if (menuWasOpen) {
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToFolderPage(folder)));
    } else {
      scrollToFolderPage(folder);
    }
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    if (next[next.length - 1] !== folder) {
      next.push(folder);
      historyRef.current = next;
      historyIndexRef.current = next.length - 1;
    }
  };

  const stepHistory = (direction: -1 | 1) => {
    const nextIndex = historyIndexRef.current + direction;
    const target = historyRef.current[nextIndex];
    if (!target) return;
    historyIndexRef.current = nextIndex;
    if (isPortfolioTabId(target)) scrollToTab(target);
    else if (isFolderId(target)) scrollToFolderPage(target);
  };

  const openPeek = (id: PortfolioTabId, event: MouseEvent<HTMLElement>) => {
    const content = peekContent(id);
    if (!content) return;
    event.preventDefault();
    const page = document.getElementById("main-content");
    page?.scrollTo({ top: page.scrollTop, behavior: "auto" });
    window.scrollTo({ top: window.scrollY, behavior: "auto" });
    scrollRef.current = { page: page?.scrollTop ?? 0, window: window.scrollY };
    triggerRef.current = event.currentTarget;
    peekByPointerRef.current = event.detail > 0;
    peekOpenRef.current = true;
    const rect = event.currentTarget.getBoundingClientRect();
    const origin =
      event.detail === 0
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: event.clientX, y: event.clientY };
    setPeek({ content, origin });
  };

  const openPalette = (event: MouseEvent<HTMLElement>) => {
    paletteReturnRef.current = document.activeElement as HTMLElement | null;
    paletteByPointerRef.current = event.detail > 0;
    setMenuOpen(false);
    setPaletteOpen(true);
  };

  const closePalette = (shouldRestore = true) => {
    setPaletteOpen(false);
    if (shouldRestore) {
      const focusVisible = !paletteByPointerRef.current;
      requestAnimationFrame(() => restoreFocus(paletteReturnRef.current, focusVisible));
    }
  };

  const finishIntro = useCallback(() => setIntro(false), []);

  const closePeek = (shouldRestore = true) => {
    peekOpenRef.current = false;
    setPeek(null);
    requestAnimationFrame(() => {
      if (shouldRestore) restoreFocus(triggerRef.current, !peekByPointerRef.current);
    });
  };

  const openPeekSection = () => {
    const id = peek?.content.id;
    if (id && isPortfolioTabId(id)) pendingSectionRef.current = id;
    closePeek(false);
  };

  return (
    <div
      className={`arc-window${collapsed ? " is-collapsed" : ""}${menuOpen ? " is-menu-open" : ""}`}
      data-theme={activeFolder}
    >
      <Sidebar
        activeFolder={activeFolder}
        collapsed={collapsed}
        menuOpen={menuOpen}
        onBack={() => stepHistory(-1)}
        onForward={() => stepHistory(1)}
        onNavigateFolder={goToFolder}
        onToggle={() => setCollapsed((value) => !value)}
        onOpenSearch={openPalette}
        onToggleMenu={() => setMenuOpen((value) => !value)}
      />
      {collapsed ? (
        <button className="sidebar-reveal" type="button" onClick={() => setCollapsed(false)} aria-label="Show sidebar">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="2.2" y="3" width="11.6" height="10" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <path d="M6.2 3v10" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </button>
      ) : null}
      <main className="arc-stage">
        <div className="arc-page" id="main-content" tabIndex={-1}>
          <PortfolioContent
            highlightedRow={highlightedRow}
            highlightKey={highlightKey}
            onPeek={openPeek}
            onOpenExperience={openExperience}
            onToggleExperience={toggleExperience}
            openExperienceId={openExperienceId}
          />
        </div>
      </main>
      {peek ? (
        <Peek
          content={peek.content}
          onClose={() => closePeek()}
          onOpenSection={openPeekSection}
          origin={peek.origin}
        />
      ) : null}
      {paletteOpen ? (
        <CommandPalette
          onClose={() => closePalette()}
          onNavigate={(tab) => {
            closePalette(false);
            goToTab(tab);
          }}
        />
      ) : null}
      {intro ? <IntroOverlay onDone={finishIntro} /> : null}
    </div>
  );
}
