"use client";

import type { MouseEvent } from "react";
import {
  education,
  experiences,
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

type PortfolioContentProps = {
  onPeek: (id: PortfolioTabId, event: MouseEvent<HTMLElement>) => void;
};

export default function PortfolioContent({ onPeek }: PortfolioContentProps) {
  const peekLink = (id: PortfolioTabId, label: string) => (
    <a aria-haspopup="dialog" className="hero-link" href={`#${id}`} onClick={(event) => onPeek(id, event)}>
      {label}
    </a>
  );

  return (
    <div className="content-inner">
      <section className="about-section portfolio-section" data-theme="about" id="about" aria-labelledby="about-title">
        <div className="hero-copy">
          <h1 id="about-title">Brandon Cheng</h1>
          <p className="hero-subtitle">CS @ Duke · Software Engineer</p>
          <p className="hero-about">
            Previously built ML pipelines at {peekLink("paypal", "PayPal")} and automation software at{" "}
            {peekLink("kalshi", "Kalshi")}.
          </p>
        </div>
      </section>

      <section
        className="detail-section tab-page portfolio-section"
        data-theme="education"
        id="education"
        aria-labelledby="education-title"
      >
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
          className="detail-section tab-page portfolio-section experience-page"
          data-theme={experience.id}
          id={experience.id}
          key={experience.id}
          aria-labelledby={`${experience.id}-title`}
        >
          <div className="experience-banner" aria-hidden="true">
            <span className="experience-banner-mark">{experience.company.slice(0, 1)}</span>
            <span className="experience-banner-meta">
              {experience.role} · {experience.date}
            </span>
          </div>
          <header className="section-heading">
            <h2 id={`${experience.id}-title`}>
              <a
                className="peek-link"
                href={`#${experience.id}`}
                onClick={(event) => onPeek(experience.id, event)}
              >
                {experience.company}
              </a>
            </h2>
            <p className="sr-only">
              {experience.role}, {experience.date}
            </p>
          </header>
          <p className="key-result">
            <span className="detail-label">Key result</span>
            {experience.impact}
          </p>
          <ul className="experience-bullets">
            {experience.contributions.slice(0, 2).map((contribution) => (
              <li key={contribution}>{contribution}</li>
            ))}
          </ul>
        </section>
      ))}

      {hackathonEntries.map((entry) => (
        <section
          className="detail-section tab-page portfolio-section"
          data-theme={entry.id}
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
          data-theme={entry.id}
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
