"use client";

import type { MouseEvent } from "react";
import {
  pinnedLinks,
  sidebarFolders,
  type PortfolioFolderId,
} from "@/data/portfolio";
import { LinkIcon, SearchIcon } from "./icons";
import { useShortcutLabel } from "./useShortcutLabel";

type SidebarProps = {
  activeFolder: PortfolioFolderId;
  loadingFolder: PortfolioFolderId | null;
  collapsed: boolean;
  menuOpen: boolean;
  onNavigateFolder: (folder: PortfolioFolderId) => void;
  onToggle: () => void;
  onToggleMenu: () => void;
  onBack: () => void;
  onForward: () => void;
  onOpenSearch: (event: MouseEvent<HTMLElement>) => void;
};

function FolderIcon() {
  return (
    <svg className="pin-icon" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M2.2 4.4h3.3l1.1 1.2h7.2v6.3a1 1 0 0 1-1 1H3.2a1 1 0 0 1-1-1V4.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Sidebar({
  activeFolder,
  loadingFolder,
  collapsed,
  menuOpen,
  onNavigateFolder,
  onToggle,
  onToggleMenu,
  onBack,
  onForward,
  onOpenSearch,
}: SidebarProps) {
  const shortcut = useShortcutLabel();
  return (
    <aside className={`sidebar${collapsed ? " is-collapsed" : ""}${menuOpen ? " is-menu-open" : ""}`}>
      <div className="sidebar-controls">
        <button
          aria-expanded={menuOpen}
          className="icon-button menu-button"
          type="button"
          onClick={onToggleMenu}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 4.5h10M3 8h10M3 11.5h10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </button>
        <button className="icon-button sidebar-toggle" type="button" onClick={onToggle} aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="2.2" y="3" width="11.6" height="10" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <path d="M6.2 3v10" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </button>
        <button className="icon-button" type="button" onClick={onBack} aria-label="Previous tab">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M9.6 3.6 5.2 8l4.4 4.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button className="icon-button" type="button" onClick={onForward} aria-label="Next tab">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6.4 3.6 10.8 8l-4.4 4.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <button
        aria-haspopup="dialog"
        aria-keyshortcuts={shortcut?.startsWith("⌘") ? "Meta+K" : "Control+K"}
        className="sidebar-search"
        id="sidebar-search"
        type="button"
        onClick={onOpenSearch}
      >
        <SearchIcon />
        <span className="sidebar-search-placeholder">Search my work</span>
        {shortcut ? <kbd>{shortcut}</kbd> : null}
      </button>

      <div className="sidebar-body">
        <nav className="pin-grid" aria-label="Pinned">
          {pinnedLinks.map((pin) => {
            const external = !pin.href.startsWith("#");
            return (
              <a
                aria-label={pin.label}
                className="pin-tile"
                href={pin.href}
                key={pin.label}
                rel={external ? "noreferrer" : undefined}
                target={external ? "_blank" : undefined}
                title={pin.label}
              >
                <LinkIcon name={pin.icon} />
              </a>
            );
          })}
        </nav>

        <nav aria-label="Pages" className="folder-list">
          {sidebarFolders.map((folder) => {
            const active = folder.id === activeFolder;
            const loading = folder.id === loadingFolder;
            return (
              <a
                aria-current={active ? "page" : undefined}
                aria-busy={loading || undefined}
                className={`folder-row${active ? " is-active" : ""}${loading ? " is-loading" : ""}`}
                href={`#${folder.id}`}
                key={folder.id}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigateFolder(folder.id);
                }}
              >
                {loading ? <span className="folder-spinner" aria-hidden="true" /> : <FolderIcon />}
                <span>{folder.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <span>Duke University</span>
      </div>
    </aside>
  );
}
