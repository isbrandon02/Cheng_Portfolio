import { isPlaceholder, site } from "@/content/site";
import { TakeoutBox } from "./icons";
import { OrderForm } from "./OrderForm";
import { Sheet } from "./Sheet";

export function Contact() {
  const { heading, intro, details, footer, footerZh } = site.contact;
  const { email, github, linkedin, resume } = site.links;
  const labels = site.search.actions;
  return (
    <Sheet id="contact" heading={heading}>
      <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-20">
        <div className="flex flex-col items-start">
          <p className="max-w-[20em] font-display text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.2]">{intro}</p>
          <ul className="mt-8 grid gap-1">
            {!isPlaceholder(email) && (
              <li>
                <a className="text-link" href={`mailto:${email}`}>
                  {labels.email}
                </a>
              </li>
            )}
            <li>
              <a className="text-link" href={github} target="_blank" rel="noreferrer">
                {labels.github}
              </a>
            </li>
            <li>
              <a className="text-link" href={linkedin} target="_blank" rel="noreferrer">
                {labels.linkedin}
              </a>
            </li>
            <li>
              <a
                className="text-link gap-2.5"
                {...(isPlaceholder(resume) ? { href: "#order-form" } : { href: resume, target: "_blank", rel: "noreferrer" })}
              >
                <TakeoutBox />
                {site.resumeLabel}
              </a>
            </li>
          </ul>
          <ul className="mono-label mt-8 grid gap-2 text-muted">
            {details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <OrderForm />
      </div>
      <p className="mono-label mt-auto flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 pt-14 text-center">
        {footer}
        <span lang="zh" className="font-zh text-lg tracking-normal text-accent">
          {footerZh}
        </span>
      </p>
    </Sheet>
  );
}
