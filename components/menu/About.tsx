import { site } from "@/content/site";
import { Sheet } from "./Sheet";

export function About() {
  const { heading, paragraph, rows } = site.about;
  return (
    <Sheet id="about" heading={heading}>
      <p className="max-w-[26em] font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.22] text-pretty">
        {paragraph}
      </p>
      <dl className="mt-14 border-t border-hairline md:mt-auto">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid gap-x-8 gap-y-1 border-b border-hairline py-4 sm:grid-cols-[12rem_1fr] sm:items-baseline"
          >
            <dt className="mono-label text-accent">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
