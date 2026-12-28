import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Null while rendering on the server, so nobody sees the wrong shortcut first. */
export function useIsMac(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad/i.test(navigator.userAgent),
    () => null,
  );
}
