import { ContactForm } from "@/components/site/ContactForm";
import { Experience } from "@/components/site/Experience";
import { Heading } from "@/components/site/Heading";
import { InkLine } from "@/components/site/InkLine";
import { MoreDetails } from "@/components/site/MoreDetails";
import { Nav } from "@/components/site/Nav";
import { Sketch } from "@/components/site/Sketch";
import { isPlaceholder, site } from "@/content/site";

const [about, experience, projects, contact] = site.sections;

const links = (["email", "github", "linkedin", "resume"] as const)
  .filter((id) => !isPlaceholder(site.links[id]))
  .map((id) => ({
    id,
    label: site.linkLabels[id],
    ...(id === "email" ? { href: `mailto:${site.links.email}` } : { href: site.links[id], target: "_blank", rel: "noreferrer" }),
  }));

/** Each .screen is one page that scrolling locks onto. Each data-ground sits on a stretch of the line. */
export default function Home() {
  return (
    <div className="page">
      <InkLine />
      <Nav />

      <main id="main" tabIndex={-1}>
        <section className="screen" aria-label={site.name}>
          <div className="wrap pb-7 md:pb-10" data-ground>
            <h1 className="-ml-[0.04em] font-display text-[clamp(4rem,11.6vw,10.5rem)] leading-[0.86] font-light tracking-[-0.035em]">
              {site.name}
            </h1>
          </div>
          <p className="wrap pt-7 font-medium">{site.intro.role}</p>
        </section>

        <section id={about.id} className="screen">
          <div className="wrap pb-10 md:pb-12" data-ground>
            <div className="grid items-end gap-x-10 gap-y-4 md:grid-cols-3">
              <Heading>{about.title}</Heading>
              <p className="max-w-[36ch] font-display text-2xl leading-snug text-pretty md:col-span-2 md:text-[1.75rem]">
                {site.about.line}
              </p>
            </div>
            <div className="blocks mt-8 md:mt-10">
              {site.about.facts.map((block) => (
                <section key={block.title}>
                  <h3>{block.title}</h3>
                  {block.note && <p className="text-muted">{block.note}</p>}
                  <ul className="mt-2">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
              {site.about.skills.map((block) => (
                <section key={block.title}>
                  <h3>{block.title}</h3>
                  <ul className="mt-2 flex flex-wrap gap-x-4">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
              <div className="desk" data-art data-seen>
                <Sketch of="desk" label={site.about.drawing} />
              </div>
            </div>
          </div>
        </section>

        <section id={experience.id} className="screen pinned">
          <Experience title={experience.title} />
        </section>

        <section id={projects.id} className="screen pinned">
          <div className="wrap pb-10 md:pb-16" data-ground>
            <Heading>{projects.title}</Heading>
            <div className="mt-8 grid gap-x-12 gap-y-8 md:mt-10 md:grid-cols-2 lg:grid-cols-3">
              {site.projects.map((project) => (
                <article key={project.id} id={project.id}>
                  <h3 className="font-display text-[1.9rem] leading-tight md:text-[2rem]">{project.name}</h3>
                  <p className="text-muted">{project.date}</p>
                  <p className="mt-3 max-w-[36em] text-pretty">{project.description}</p>
                  <MoreDetails of={project.name} details={project.details} tools={project.tools} links={project.links} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id={contact.id} className="screen">
          <div className="wrap grid gap-x-16 gap-y-6 md:grid-cols-2">
            <div>
              <Heading>{contact.title}</Heading>
              <ul className="mt-4 flex gap-x-6 md:mt-10 md:block">
                {links.map(({ id, label, ...link }) => (
                  <li key={id}>
                    <a className="text-link" {...link}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <ContactForm />
          </div>
          <div className="wrap pt-14 md:pt-20">
            <div className="relative" data-ground>
              <p data-line-end className="last-stop font-display text-2xl md:text-3xl">
                {site.next}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
