"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { DishSection } from "@/content/site";

type Opened = { id: string; name: string; count: number };

type MenuState = {
  /** The one open drawer in each section. */
  open: Record<DishSection, string | null>;
  /** Everything the visitor has opened, for the corner receipt. */
  opened: Opened[];
  setDish: (section: DishSection, id: string, name: string, isOpen: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
};

const MenuContext = createContext<MenuState | null>(null);

export function MenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<MenuState["open"]>({ experience: null, projects: null });
  const [opened, setOpened] = useState<Opened[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const value = useMemo<MenuState>(
    () => ({
      open,
      opened,
      searchOpen,
      setSearchOpen,
      setDish(section, id, name, isOpen) {
        if ((open[section] === id) === isOpen) return;
        setOpen({ ...open, [section]: isOpen ? id : null });
        if (!isOpen) return;
        setOpened((list) =>
          list.some((entry) => entry.id === id)
            ? list.map((entry) => (entry.id === id ? { ...entry, count: entry.count + 1 } : entry))
            : [...list, { id, name, count: 1 }],
        );
      },
    }),
    [open, opened, searchOpen],
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error("useMenu must be used inside MenuProvider");
  return menu;
}
