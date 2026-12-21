"use client";

import {
  pinnedLinks,
  sidebarFolders,
  type PortfolioFolderId,
  type PortfolioTabId,
} from "@/data/portfolio";
import { LinkIcon, SearchIcon } from "./icons";
import { useShortcutLabel } from "./useShortcutLabel";

type SidebarProps = {
  activeTab: PortfolioTabId;
  collapsed: boolean;
  menuOpen: boolean;
  openFolder: PortfolioFolderId | null;
  onNavigate: (tab: PortfolioTabId) => void;
  onToggleFolder: (folder: PortfolioFolderId) => void;
  onToggle: () => void;
  onToggleMenu: () => void;
  onBack: () => void;
  onForward: () => void;
  onOpenSearch: () => void;
};

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg className="pin-icon" viewBox="0 0 16 16" aria-hidden="true">
      {open ? (
        <path
          d="M2.1 6.1h11.8l-1.2 5.4a1 1 0 0 1-1 .8H4.3a1 1 0 0 1-1-.8L2.1 6.1ZM2.4 4.2h3.2l1 1.1h6.8v.8H2.4V4.2Z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M2.2 4.4h3.3l1.1 1.2h7.2v6.3a1 1 0 0 1-1 1H3.2a1 1 0 0 1-1-1V4.4Z"
          fill="currentColor"
        />
      )}
    </svg>
  );
}

function TabGlyph({ id }: { id: PortfolioTabId }) {
  const mark = id.slice(0, 1).toUpperCase();
  return (
    <span className={`tab-glyph tab-glyph-${id}`} aria-hidden="true">
      {mark}
    </span>
  );
}

export default function Sidebar({
  activeTab,
  collapsed,
  menuOpen,
  openFolder,
  onNavigate,
  onToggleFolder,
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
        aria-keyshortcuts="Meta+K Control+K"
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
        <a className="space-name" href="#about" onClick={(event) => { event.preventDefault(); onNavigate("about"); }}>
          <span className="space-icon" aria-hidden="true">B</span>
          <span>Brandon Cheng</span>
        </a>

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

        <nav aria-label="Folders" className="folder-list">
          {sidebarFolders.map((folder) => {
            const open = openFolder === folder.id;
            const containsActive = folder.tabs.some((tab) => tab.id === activeTab);
            return (
              <div className={`folder${open ? " is-open" : ""}${containsActive ? " has-active" : ""}`} key={folder.id}>
                <button
                  aria-expanded={open}
                  className="folder-row"
                  onClick={() => onToggleFolder(folder.id)}
                  type="button"
                >
                  <FolderIcon open={open} />
                  <span>{folder.label}</span>
                </button>
                <div className="folder-tabs" inert={!open}>
                  <div className="folder-tabs-inner">
                    {folder.tabs.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <a
                          aria-current={active ? "page" : undefined}
                          className={`sidebar-tab${active ? " is-active" : ""}`}
                          href={`#${tab.id}`}
                          key={tab.id}
                          tabIndex={open ? undefined : -1}
                          onClick={(event) => {
                            event.preventDefault();
                            onNavigate(tab.id);
                          }}
                        >
                          <TabGlyph id={tab.id} />
                          <span className="tab-copy">
                            <span className="tab-title">{tab.label}</span>
                            {active ? <span className="tab-subtitle">{tab.subtitle}</span> : null}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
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
