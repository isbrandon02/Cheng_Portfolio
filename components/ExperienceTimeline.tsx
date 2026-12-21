"use client";

import { useRef, type CSSProperties, type KeyboardEvent } from "react";
import { experiences } from "@/data/portfolio";

type ExperienceId = (typeof experiences)[number]["id"];

const colors: Record<ExperienceId, string> = {
  paypal: "#003087",
  kalshi: "#1a7a43",
  "duke-it": "#012169",
};

const timeline = [...experiences].sort((a, b) => b.endOrder - a.endOrder);

type ExperienceTimelineProps = {
  openId: ExperienceId | null;
  onToggle: (id: ExperienceId) => void;
};

export default function ExperienceTimeline({ openId, onToggle }: ExperienceTimelineProps) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();

    let next = index;
    if (event.key === "ArrowDown") next = (index + 1) % timeline.length;
    if (event.key === "ArrowUp") next = (index - 1 + timeline.length) % timeline.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = timeline.length - 1;
    buttons.current[next]?.focus();
  };

  return (
    <ol className="experience-timeline">
      {timeline.map((experience, index) => {
        const open = openId === experience.id;
        const panelId = `experience-panel-${experience.id}`;
        return (
          <li
            className={`timeline-item${open ? " is-open" : ""}`}
            id={experience.id}
            key={experience.id}
            style={{ "--company-color": colors[experience.id] } as CSSProperties}
          >
            <span className="timeline-dot" aria-hidden="true" />
            <button
              aria-controls={panelId}
              aria-expanded={open}
              className="timeline-trigger"
              onClick={() => onToggle(experience.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
            >
              <span className="timeline-copy">
                <span className="timeline-company">{experience.company}</span>
                <span className="timeline-role">{experience.role}</span>
              </span>
              <span className="timeline-date">{experience.timelineDate}</span>
            </button>
            <div
              className="timeline-panel"
              id={panelId}
              inert={!open}
            >
              <div className="timeline-panel-inner">
                {experience.story.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <a className="timeline-link" href={experience.website} rel="noreferrer" target="_blank">
                  {experience.company} website
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
