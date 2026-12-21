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
import {
  runSectionTransition,
  sidebarItemOrigin,
  transitionKind,
} from "./sectionTransition";

const SCROLL_KEYS = new Set(["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]);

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
  const highlightTimerRef = useRef(0);
  const [loadingFolder, setLoadingFolder] = useState<PortfolioFolderId | null>(null);
  const transitionTargetRef = useRef<PortfolioFolderId | null>(null);
  const swipeNavigateRef = useRef<(direction: -1 | 1) => void>(() => {});

  const navigateSection = (
    folder: PortfolioFolderId,
    apply: () => void,
    options: { fromSearch?: boolean; originFolder?: PortfolioFolderId | null } = {},
  ) => {
    const from = transitionTargetRef.current ?? activeFolderRef.current;
    const fromSearch = options.fromSearch ?? false;
    const kind = transitionKind(from, folder, fromSearch);
    const origin = sidebarItemOrigin(options.originFolder === undefined ? folder : options.originFolder);
    const showSpinner = !fromSearch && options.originFolder !== null && folder !== from;
    transitionTargetRef.current = folder;

    runSectionTransition({
      kind,
      to: folder,
      origin,
      update: () => {
        apply();
        setLoadingFolder(showSpinner ? folder : null);
      },
      onEnd: () => {
        if (transitionTargetRef.current === folder) {
          transitionTargetRef.current = null;
          setLoadingFolder(null);
        }
      },
    });
  };

  const flashRow = (tab: PortfolioTabId) => {
    setHighlightedRow(tab);
    setHighlightKey((key) => key + 1);
    window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlightedRow(null), 1800);
  };

  const scrollElementToStart = (element: HTMLElement, behavior: ScrollBehavior) => {
    const main = document.getElementById("main-content");
    if (!main) return;
    const left = element.getBoundingClientRect().left - main.getBoundingClientRect().left + main.scrollLeft;
    main.scrollTo({ left, behavior });
    element.scrollTo({ top: 0, behavior: "instant" });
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

  // Swipes, wheel gestures, and scrolling keys use the same transition as sidebar clicks.
  useEffect(() => {
    swipeNavigateRef.current = (direction) => {
      const order = sidebarFolders.map((folder) => folder.id);
      const from = transitionTargetRef.current ?? activeFolderRef.current;
      const index = order.indexOf(from);
      const target = order[index + direction];
      if (!target) return;
      navigateSection(target, () => scrollToFolderPage(target, "instant"), { originFolder: target });
      const next = historyRef.current.slice(0, historyIndexRef.current + 1);
      if (next[next.length - 1] !== target) {
        next.push(target);
        historyRef.current = next;
        historyIndexRef.current = next.length - 1;
      }
    };
  });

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
      const viewTop = page.getBoundingClientRect().top;
      const viewBottom = page.getBoundingClientRect().bottom;
      const cardRect = card.getBoundingClientRect();
      if (cardRect.top < viewTop || cardRect.bottom > viewBottom) {
        page.scrollTo({ top: page.scrollTop + cardRect.top - viewTop - 24, behavior });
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

  useEffect(() => {
    const main = document.getElementById("main-content");

    const updateActiveSection = () => {
      if (peekOpenRef.current) return;
      const mainLeft = main?.getBoundingClientRect().left ?? 0;
      const viewport = main?.clientWidth ?? window.innerWidth;
      const line = mainLeft + viewport * 0.34;
      let current: PortfolioFolderId = "home";

      for (const folder of sidebarFolders) {
        const element = document.getElementById(folderPages[folder.id]);
        if (!element) continue;
        if (element.getBoundingClientRect().left <= line) current = folder.id;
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
      if (window.scrollX !== 0 || window.scrollY !== 0) {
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
    if (page) page.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      if (page) page.style.overflow = pageOverflow;
      document.body.style.overflow = bodyOverflow;
      document.body.style.position = bodyPosition;
      document.body.style.top = bodyTop;
      document.body.style.width = bodyWidth;
      if (page) page.scrollLeft = scrollRef.current.page;
      window.scrollTo(0, 0);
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
      if (!main) return;
      const active = document.activeElement;
      if (active?.closest("input, textarea, select, [contenteditable='true']")) return;
      // Space activates a focused button or link.
      if (event.key === " " && active?.closest("button, a, [role='button']")) return;
      // Arrow keys inside the experience timeline move between its rows.
      if ((event.key === "ArrowUp" || event.key === "ArrowDown") && active?.closest(".timeline-trigger")) return;

      const section = document.getElementById(folderPages[activeFolderRef.current]);
      const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
      if (vertical && section && section.scrollHeight > section.clientHeight + 1) {
        event.preventDefault();
        section.scrollBy({ top: event.key === "ArrowUp" ? -60 : 60, behavior: "instant" });
        return;
      }

      const backward =
        event.key === "ArrowLeft" ||
        event.key === "ArrowUp" ||
        event.key === "PageUp" ||
        (event.key === " " && event.shiftKey);
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        const target = event.key === "Home" ? sidebarFolders[0].id : sidebarFolders[sidebarFolders.length - 1].id;
        const from = transitionTargetRef.current ?? activeFolderRef.current;
        if (target !== from) {
          navigateSection(target, () => scrollToFolderPage(target, "instant"), { originFolder: target });
        }
        return;
      }
      if (
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === "PageUp" ||
        event.key === "PageDown" ||
        event.key === " " ||
        vertical
      ) {
        event.preventDefault();
        swipeNavigateRef.current(backward ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Sideways wheel and trackpad swipes move one full section.
    // Vertical scrolling stays within the current section.
    let gestureLocked = false;
    let gestureTimer = 0;
    let accumulated = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented) return;
      if (peekOpenRef.current || document.querySelector(".palette-layer, .intro-layer")) return;
      const main = document.getElementById("main-content");
      if (!main) return;

      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal) return;

      event.preventDefault();

      // Keep one gesture, including trackpad momentum, on a single section change.
      window.clearTimeout(gestureTimer);
      gestureTimer = window.setTimeout(() => {
        gestureLocked = false;
        accumulated = 0;
      }, 180);
      if (gestureLocked) return;

      const delta = event.deltaMode === 1 ? event.deltaX * 16 : event.deltaX;
      if (Math.sign(delta) !== Math.sign(accumulated)) accumulated = 0;
      accumulated += delta;
      if (Math.abs(accumulated) < 12) return;

      gestureLocked = true;
      const direction = accumulated > 0 ? 1 : -1;
      accumulated = 0;
      swipeNavigateRef.current(direction);
    };

    let touchStart: { x: number; y: number; horizontal: boolean | null } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchStart = null;
        return;
      }
      const touch = event.touches[0];
      touchStart = { x: touch.clientX, y: touch.clientY, horizontal: null };
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!touchStart || event.touches.length !== 1) return;
      if (peekOpenRef.current || document.querySelector(".palette-layer, .intro-layer")) return;
      const touch = event.touches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      if (touchStart.horizontal === null && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
        touchStart.horizontal = Math.abs(dx) > Math.abs(dy);
      }
      // Sideways swipes change sections through the page transition.
      if (touchStart.horizontal && event.cancelable) event.preventDefault();
    };
    const onTouchEnd = (event: TouchEvent) => {
      const start = touchStart;
      touchStart = null;
      if (!start?.horizontal) return;
      if (peekOpenRef.current || document.querySelector(".palette-layer, .intro-layer")) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      if (Math.abs(dx) < 48) return;
      swipeNavigateRef.current(dx < 0 ? 1 : -1);
    };

    const main = document.getElementById("main-content");
    main?.addEventListener("wheel", onWheel, { passive: false });
    main?.addEventListener("touchstart", onTouchStart, { passive: true });
    main?.addEventListener("touchmove", onTouchMove, { passive: false });
    main?.addEventListener("touchend", onTouchEnd, { passive: true });
    const onTouchCancel = () => {
      touchStart = null;
    };
    main?.addEventListener("touchcancel", onTouchCancel);
    return () => {
      window.clearTimeout(gestureTimer);
      main?.removeEventListener("wheel", onWheel);
      main?.removeEventListener("touchstart", onTouchStart);
      main?.removeEventListener("touchmove", onTouchMove);
      main?.removeEventListener("touchend", onTouchEnd);
      main?.removeEventListener("touchcancel", onTouchCancel);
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
    setMenuOpen(false);
    navigateSection(
      folderForTab(tab),
      () => {
        scrollToTab(tab, true, true, "instant");
      },
      { fromSearch: true, originFolder: null },
    );
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    if (next[next.length - 1] !== tab) {
      next.push(tab);
      historyRef.current = next;
      historyIndexRef.current = next.length - 1;
    }
  };

  const goToFolder = (folder: PortfolioFolderId) => {
    const originFolder = folder;
    setMenuOpen(false);
    navigateSection(folder, () => scrollToFolderPage(folder, "instant"), { originFolder });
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
    const folder = isPortfolioTabId(target) ? folderForTab(target) : isFolderId(target) ? target : null;
    if (!folder) return;
    navigateSection(
      folder,
      () => {
        if (isPortfolioTabId(target)) scrollToTab(target, true, true, "instant");
        else scrollToFolderPage(folder, "instant");
      },
      { originFolder: null },
    );
  };

  const openPeek = (id: PortfolioTabId, event: MouseEvent<HTMLElement>) => {
    const content = peekContent(id);
    if (!content) return;
    event.preventDefault();
    const page = document.getElementById("main-content");
    page?.scrollTo({ left: page.scrollLeft, behavior: "auto" });
    scrollRef.current = { page: page?.scrollLeft ?? 0, window: window.scrollY };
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
        loadingFolder={loadingFolder}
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
        <div className="page-progress" aria-hidden="true" />
      </main>
      <div className="section-wash" aria-hidden="true" />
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
