"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function getLabel() {
  if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return null;
  const platform = navigator.platform || navigator.userAgent;
  return /Mac|iPhone|iPad|iPod/i.test(platform) ? "⌘K" : "Ctrl K";
}

/**
 * Search shortcut for this device: "⌘K" on Apple, "Ctrl K" elsewhere, null on touch-only devices.
 * Null on the server too, so Windows visitors never see a ⌘K flash before hydration.
 */
export function useShortcutLabel() {
  return useSyncExternalStore(subscribe, getLabel, () => null);
}
