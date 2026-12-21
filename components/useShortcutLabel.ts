"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function getLabel() {
  if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return null;
  const platform = navigator.platform || navigator.userAgent;
  return /Mac|iPhone|iPad|iPod/i.test(platform) ? "⌘K" : "Ctrl K";
}

/** Keyboard shortcut for search on this device, or null on touch-only devices. */
export function useShortcutLabel() {
  return useSyncExternalStore(subscribe, getLabel, () => "⌘K");
}
