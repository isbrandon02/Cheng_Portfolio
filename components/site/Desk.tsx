"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { Sketch } from "./Sketch";

const { drawing, desk } = site.about;

/** The desk, with a button over the MacBook that shuts it and one over the lamp that switches it off. */
export function Desk() {
  const [open, setOpen] = useState(true);
  const [lit, setLit] = useState(true);

  return (
    <div className="desk-top" data-lid={open ? "open" : "shut"} data-lamp={lit ? "on" : "off"}>
      <button type="button" className="on-lid" aria-label={open ? desk.close : desk.open} onClick={() => setOpen(!open)} />
      <button type="button" className="on-lamp" aria-label={lit ? desk.off : desk.on} onClick={() => setLit(!lit)} />
      <Sketch of="desk" label={drawing} />
    </div>
  );
}
