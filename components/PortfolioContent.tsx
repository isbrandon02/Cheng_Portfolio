"use client";

import type { MouseEvent } from "react";
import { useShortcutLabel } from "./useShortcutLabel";
import {
  aboutLine,
  education,
  experiences,
  featuredWork,
  hackathonEntries,
  projectEntries,
  type PortfolioTabId,
} from "@/data/portfolio";

function TechPills({ value }: { value: string }) {
  return (
    <ul className="tech-pills">
      {value.split(" · ").map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const featuredItems = featuredWork.map((id) => {
  const experience = experiences.find((entry) => entry.id === id);
  if (experience) {
    return { id, kind: "Experience", title: experience.company, detail: experience.role };
  }
  const project = projectEntries.find((entry) => entry.id === id);
  return { id, kind: "Project", title: project?.name ?? id, detail: project?.date ?? "" };
});

type PortfolioContentProps = {
  onOpenSearch: () => void;
  onPeek: (id: PortfolioTabId, event: MouseEvent<HTMLElement>) => void;
};

export default function PortfolioContent({ onOpenSearch, onPeek }: PortfolioContentProps) {
  const shortcut = useShortcutLabel();
  return (
    <div className="content-inner">
      <section className="about-section portfolio-section" id="about" aria-labelledby="about-title">
        <div className="hero-copy">
          <h1 id="about-title">Brandon Cheng</h1>
          <p className="hero-subtitle">CS @ Duke</p>
          <p className="hero-subtitle">Software Engineer</p>
          <p className="hero-about">{aboutLine}</p>
        </div>

        <div className="featured">
          <p className="eyebrow">Featured work</p>
          <div className="featured-grid">
            {featuredItems.map((item) => (
              <button
                aria-haspopup="dialog"
                className="feature-card"
                key={item.id}
                onClick={(event) => onPeek(item.id, event)}
                type="button"
              >
                <span className="feature-kind">{item.kind}</span>
                <span className="feature-title">{item.title}</span>
                <span className="feature-detail">{item.detail}</span>
                <span className="feature-peek" aria-hidden="true">
                  Peek
                  <svg viewBox="0 0 16 16">
                    <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            ))}
          </div>
        </div>

        <button className="kbd-hint" type="button" onClick={onOpenSearch}>
          {shortcut ? (
            <>
              Press <kbd>{shortcut}</kbd> to search my work
            </>
          ) : (
            "Tap to search my work"
          )}
        </button>
      </section>

      <section className="detail-section tab-page portfolio-section" id="education" aria-labelledby="education-title">
        <header className="section-heading">
          <p className="eyebrow">About me</p>
          <h2 id="education-title">Education</h2>
        </header>
        <article className="item-card is-static">
          <div className="item-card-top">
            <h3>{education.school}</h3>
          </div>
        </article>
      </section>

      {experiences.map((experience) => (
        <section
          className="detail-section tab-page portfolio-section"
          id={experience.id}
          key={experience.id}
          aria-labelledby={`${experience.id}-title`}
        >
          <header className="section-heading">
            <p className="eyebrow">{experience.role}</p>
            <h2 id={`${experience.id}-title`}>
              <a
                className="peek-link"
                href={`#${experience.id}`}
                onClick={(event) => onPeek(experience.id, event)}
              >
                {experience.company}
              </a>
            </h2>
            <p>{experience.date}</p>
          </header>
          <TechPills value={experience.technologies} />
          <div className="experience-details is-static">
            <div>
              <span className="detail-label">Contributions</span>
              <ul>
                {experience.contributions.map((contribution) => (
                  <li key={contribution}>{contribution}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="detail-label">Impact</span>
              <p>{experience.impact}</p>
              <a className="site-link" href={experience.website} rel="noreferrer" target="_blank">
                Organization website
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      ))}

      {hackathonEntries.map((entry) => (
        <section
          className="detail-section tab-page portfolio-section"
          id={entry.id}
          key={entry.id}
          aria-labelledby={`${entry.id}-title`}
        >
          <header className="section-heading">
            <p className="eyebrow">Hackathons</p>
            <h2 id={`${entry.id}-title`}>{entry.name}</h2>
            <p>{entry.date}</p>
          </header>
          <p className="tab-description">{entry.description}</p>
          <TechPills value={entry.technologies} />
        </section>
      ))}

      {projectEntries.map((entry) => (
        <section
          className="detail-section tab-page portfolio-section"
          id={entry.id}
          key={entry.id}
          aria-labelledby={`${entry.id}-title`}
        >
          <header className="section-heading">
            <p className="eyebrow">Projects</p>
            <h2 id={`${entry.id}-title`}>
              <a
                className="peek-link"
                href={`#${entry.id}`}
                onClick={(event) => onPeek(entry.id, event)}
              >
                {entry.name}
              </a>
            </h2>
            <p>{entry.date}</p>
          </header>
          <p className="tab-description">{entry.description}</p>
          <TechPills value={entry.technologies} />
        </section>
      ))}
    </div>
  );
}
