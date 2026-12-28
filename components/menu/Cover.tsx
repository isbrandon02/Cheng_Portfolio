import { site } from "@/content/site";
import { NavMenu } from "./NavMenu";
import { headingId, Sheet } from "./Sheet";
import { Storefront } from "./Storefront";

export function Cover() {
  const { cover } = site;
  return (
    <Sheet id="cover">
      <NavMenu />
      <div className="mt-14 md:mt-20">
        <p className="mono-label text-accent">{cover.label}</p>
        <h1
          id={headingId("cover")}
          tabIndex={-1}
          className="mt-4 -ml-[0.04em] font-display text-[clamp(4rem,21vw,7rem)] leading-[0.88] font-light tracking-[-0.035em] md:text-[clamp(5rem,12.8vw,10rem)] md:whitespace-nowrap"
        >
          {site.name}
        </h1>
      </div>
      <div className="mt-12 grid flex-1 gap-12 lg:grid-cols-[1fr_minmax(0,620px)] lg:gap-10">
        <div className="lg:self-end lg:pb-1">
          <p className="font-medium">{cover.subtitle}</p>
          <p className="mt-3 max-w-[34ch] font-display text-[1.6rem] leading-snug text-muted">{cover.line}</p>
        </div>
        <div className="flex flex-col lg:self-end">
          <p className="open-tag mono-label">{cover.openTag}</p>
          <Storefront />
          <ul className="mono-label mt-5 flex flex-wrap justify-between gap-x-6 gap-y-2 border-y border-dashed border-dash py-3">
            {cover.strip.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </Sheet>
  );
}
