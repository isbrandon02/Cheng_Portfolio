"use client";

import type { ReactNode } from "react";
import { site, type DishSection, type Ticket } from "@/content/site";
import { useMenu } from "./MenuProvider";

type DishProps = {
  section: DishSection;
  id: string;
  name: string;
  date: string;
  ticket: Ticket;
  eyebrow?: ReactNode;
  code?: string;
  tag?: string;
  children: ReactNode;
};

export const dishButtonId = (id: string) => `dish-${id}`;

/** A menu row (course or project) whose order ticket slides open underneath. */
export function Dish({ section, id, name, date, ticket, eyebrow, code, tag, children }: DishProps) {
  const { open, setDish } = useMenu();
  const isOpen = open[section] === id;
  const ticketId = `ticket-${id}`;
  const labels = site.ticketLabels;

  return (
    <article>
      <div className="dish">
        {eyebrow}
        <h3>
          <button
            type="button"
            id={dishButtonId(id)}
            className="dish-button"
            aria-expanded={isOpen}
            aria-controls={ticketId}
            onClick={() => setDish(section, id, name, !isOpen)}
          >
            {code && <span className="mono-label w-full text-accent sm:w-12">{code}</span>}
            <span className="font-display text-[clamp(1.9rem,4vw,2.75rem)] leading-[1.05]">{name}</span>
            {tag && <span className="tag mono-label">{tag}</span>}
            <span className="dish-date">
              <span className="leader" aria-hidden="true" />
              <span className="mono-label whitespace-nowrap">{date}</span>
              <span className="dish-mark" aria-hidden="true" />
            </span>
          </button>
        </h3>
        {children}
      </div>
      <div id={ticketId} className="drawer" data-open={isOpen} inert={!isOpen}>
        <div>
          <div className="ticket">
            <p className="mono-label flex justify-between gap-4 border-b border-dashed border-dash pb-3">
              <span>{labels.title}</span>
              <span className="text-right">{name}</span>
            </p>
            <dl className="mt-5 grid gap-6 md:grid-cols-3 md:gap-8">
              {(["built", "problem", "result"] as const).map((part) => (
                <div key={part}>
                  <dt className="mono-label text-accent">{labels[part]}</dt>
                  <dd className="mt-2 text-[0.95rem] leading-relaxed">{ticket[part]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </article>
  );
}
