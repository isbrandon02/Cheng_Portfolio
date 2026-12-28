import { site } from "@/content/site";
import { Dish } from "./Dish";
import { Sheet } from "./Sheet";

export function Projects() {
  const { heading, items, chefsPick } = site.projects;
  return (
    <Sheet id="projects" heading={heading}>
      <ul>
        {items.map((item) => (
          <li key={item.id} className="border-b border-hairline py-7 first:pt-0">
            <Dish
              section="projects"
              id={item.id}
              name={item.name}
              date={item.date}
              ticket={item.ticket}
              code={item.code}
              tag={item.chefsPick ? chefsPick : undefined}
            >
              <p className="mt-2 max-w-[38em] font-display text-[1.35rem] leading-snug text-muted sm:pl-16">
                {item.description}
              </p>
              <p className="mono-label mt-3 text-muted sm:pl-16">
                {site.ticketLabels.tools} · {item.tools.join(", ")}
              </p>
            </Dish>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
