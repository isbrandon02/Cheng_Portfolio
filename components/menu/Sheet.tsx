import type { ReactNode } from "react";
import { site, type SheetHeading, type SheetId } from "@/content/site";

const order: SheetId[] = ["cover", "about", "experience", "projects", "contact"];

export const headingId = (id: SheetId) => `${id}-title`;

type SheetProps = { id: SheetId; heading?: SheetHeading; children: ReactNode };

/** One bound page of the menu: binding strip, double border and running footer. */
export function Sheet({ id, heading, children }: SheetProps) {
  return (
    <section id={id} data-sheet={id} aria-labelledby={headingId(id)} className="sheet">
      {heading && (
        <div className="mb-10 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-hairline pb-6 md:mb-14">
          <h2
            id={headingId(id)}
            tabIndex={-1}
            className="font-display text-[clamp(3rem,7vw,5rem)] leading-none font-light tracking-[-0.02em]"
          >
            {heading.title}
          </h2>
          <span lang="zh" className="font-zh text-xl text-accent md:text-2xl">
            {heading.zh}
          </span>
          <p className="w-full font-display text-2xl text-muted italic sm:ml-auto sm:w-auto">{heading.subtitle}</p>
        </div>
      )}
      <div className="flex flex-1 flex-col">{children}</div>
      <footer className="mono-label mt-14 flex flex-wrap justify-between gap-x-6 gap-y-1 text-muted">
        <span>{site.runningFooter}</span>
        <span>{site.ui.page(order.indexOf(id) + 1, site.sheetNames[id])}</span>
      </footer>
    </section>
  );
}
