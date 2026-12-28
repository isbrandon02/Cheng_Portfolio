import { site } from "@/content/site";
import { Dish } from "./Dish";
import { Sheet } from "./Sheet";

export function Experience() {
  const { heading, courses, footer } = site.experience;
  return (
    <Sheet id="experience" heading={heading}>
      <ol>
        {courses.map((course) => (
          <li key={course.id} className="border-b border-hairline py-8 first:pt-0">
            <Dish
              section="experience"
              id={course.id}
              name={course.company}
              date={course.dates}
              ticket={course.ticket}
              eyebrow={<span className="font-display text-xl text-accent italic">{course.course}</span>}
            >
              <p className="small-caps mt-1">{course.role}</p>
              <p className="mt-3 max-w-[38em] font-display text-[1.45rem] leading-snug italic">{course.description}</p>
              <p className="mono-label mt-4 text-muted">
                {site.ticketLabels.tools} · {course.tools.join(", ")}
              </p>
            </Dish>
          </li>
        ))}
      </ol>
      <p className="mono-label mt-10 text-center">{footer}</p>
    </Sheet>
  );
}
