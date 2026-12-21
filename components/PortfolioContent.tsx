"use client";

import type { CSSProperties, MouseEvent } from "react";
import {
  education,
  experiences,
  hackathonEntries,
  projectEntries,
  type PortfolioTabId,
} from "@/data/portfolio";
import ExperienceTimeline from "./ExperienceTimeline";

type PortfolioContentProps = {
  onPeek: (id: PortfolioTabId, event: MouseEvent<HTMLElement>) => void;
  highlightedRow: PortfolioTabId | null;
  highlightKey: number;
  openExperienceId: (typeof experiences)[number]["id"] | null;
  onToggleExperience: (id: (typeof experiences)[number]["id"]) => void;
  onOpenExperience: (id: (typeof experiences)[number]["id"]) => void;
};

type RowProps = {
  id: PortfolioTabId;
  title: string;
  meta: string;
  date?: string;
  result?: { value: string; label: string };
  line: string;
  accent: string;
  highlighted: boolean;
  highlightKey: number;
  onPeek?: (id: PortfolioTabId, event: MouseEvent<HTMLElement>) => void;
};

function RowContent({ title, meta, date, result, line }: Omit<RowProps, "id" | "accent" | "highlighted" | "highlightKey" | "onPeek">) {
  return (
    <>
      <span className="folder-row-accent" aria-hidden="true" />
      <span className="folder-row-main">
        <span className="folder-row-title">{title}</span>
        {meta ? <span className="folder-row-meta">{meta}</span> : null}
        {date ? <span className="folder-row-date">{date}</span> : null}
        {line ? <span className="folder-row-line">{line}</span> : null}
      </span>
      {result ? (
        <span className="folder-row-result">
          <span className="folder-row-result-value">{result.value}</span>
          <span className="folder-row-result-label">{result.label}</span>
        </span>
      ) : null}
    </>
  );
}

function FolderRow({ id, accent, highlighted, highlightKey, onPeek, ...content }: RowProps) {
  const className = `folder-item${highlighted ? " is-highlighted" : ""}${onPeek ? " is-clickable" : ""}`;
  const style = { "--row-accent": accent } as CSSProperties;
  const flash = highlighted ? <span className="folder-item-flash" key={highlightKey} aria-hidden="true" /> : null;

  if (!onPeek) {
    return (
      <article className={className} id={id} style={style}>
        {flash}
        <RowContent {...content} />
      </article>
    );
  }

  return (
    <button
      aria-haspopup="dialog"
      className={className}
      id={id}
      onClick={(event) => onPeek(id, event)}
      style={style}
      type="button"
    >
      {flash}
      <RowContent {...content} />
      <span className="sr-only">Open details</span>
    </button>
  );
}

const accents: Record<string, string> = {
  cuhackit: "#b63d68",
  chameleon: "#1f7a5c",
  "mips-cpu": "#a8561d",
  education: "#5b54e6",
};

export default function PortfolioContent({
  onPeek,
  highlightedRow,
  highlightKey,
  openExperienceId,
  onToggleExperience,
  onOpenExperience,
}: PortfolioContentProps) {
  const experienceLink = (id: (typeof experiences)[number]["id"], label: string) => (
    <a
      className="hero-link"
      href={`#${id}`}
      onClick={(event) => {
        event.preventDefault();
        onOpenExperience(id);
      }}
    >
      {label}
    </a>
  );

  const rowState = (id: PortfolioTabId) => ({
    highlighted: highlightedRow === id,
    highlightKey,
  });

  return (
    <div className="content-inner">
      <section
        className="about-section portfolio-section folder-page"
        data-folder="home"
        data-theme="home"
        id="home-page"
        aria-labelledby="home-title"
      >
        <div className="folder-page-inner" id="about">
          <div className="hero-copy">
            <h1 id="home-title">Brandon Cheng</h1>
            <p className="hero-subtitle">CS @ Duke · Software Engineer</p>
            <p className="hero-about">
              Previously built ML pipelines at {experienceLink("paypal", "PayPal")} and automation software at{" "}
              {experienceLink("kalshi", "Kalshi")}.
            </p>
          </div>
        </div>
      </section>

      <section
        className="detail-section portfolio-section folder-page"
        data-folder="about-me"
        data-theme="about-me"
        id="about-page"
        aria-labelledby="about-title"
      >
        <div className="folder-page-inner">
          <header className="section-heading">
            <h2 id="about-title">About me</h2>
          </header>
          <div className="about-education">
            <h3 className="folder-subtitle">Education</h3>
            <div className="folder-rows">
              <FolderRow
                accent={accents.education}
                id="education"
                line=""
                meta=""
                title={education.school}
                {...rowState("education")}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        className="detail-section portfolio-section folder-page"
        data-folder="experience"
        data-theme="experience"
        id="experience"
        aria-labelledby="experience-title"
      >
        <div className="folder-page-inner">
          <header className="section-heading">
            <h2 id="experience-title">Experience</h2>
          </header>
          <ExperienceTimeline onToggle={onToggleExperience} openId={openExperienceId} />
        </div>
      </section>

      <section
        className="detail-section portfolio-section folder-page"
        data-folder="hackathons"
        data-theme="hackathons"
        id="hackathons"
        aria-labelledby="hackathons-title"
      >
        <div className="folder-page-inner">
          <header className="section-heading">
            <h2 id="hackathons-title">Hackathons</h2>
          </header>
          <div className="folder-rows">
            {hackathonEntries.map((entry) => (
              <FolderRow
                accent={accents[entry.id]}
                date={entry.date}
                id={entry.id}
                key={entry.id}
                line={entry.description}
                meta={entry.technologies}
                onPeek={onPeek}
                title={entry.name}
                {...rowState(entry.id)}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        className="detail-section portfolio-section folder-page"
        data-folder="projects"
        data-theme="projects"
        id="projects"
        aria-labelledby="projects-title"
      >
        <div className="folder-page-inner">
          <header className="section-heading">
            <h2 id="projects-title">Projects</h2>
          </header>
          <div className="folder-rows">
            {projectEntries.map((entry) => (
              <FolderRow
                accent={accents[entry.id]}
                date={entry.date}
                id={entry.id}
                key={entry.id}
                line={entry.description}
                meta={entry.technologies}
                onPeek={onPeek}
                title={entry.name}
                {...rowState(entry.id)}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
