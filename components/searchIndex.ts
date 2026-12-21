import {
  aboutLine,
  contact,
  education,
  experiences,
  hackathonEntries,
  projectEntries,
  sidebarFolders,
  type PortfolioTabId,
} from "@/data/portfolio";
import type { LinkIconName } from "./icons";

export type SearchAction =
  | { type: "section"; tab: PortfolioTabId }
  | { type: "link"; href: string; newTab: boolean };

export type SearchItem = {
  id: string;
  title: string;
  subtitle: string;
  group: string;
  glyph: { kind: "tab"; tab: PortfolioTabId } | { kind: "icon"; name: LinkIconName } | { kind: "folder" };
  fields: string[];
  action: SearchAction;
};

export type SearchResult = { item: SearchItem; snippet: string | null };

const projectsFolder = sidebarFolders.find((folder) => folder.id === "projects");

const sectionItems: SearchItem[] = [
  {
    id: "about",
    title: "Home",
    subtitle: "CS @ Duke · Software Engineer",
    group: "Home",
    glyph: { kind: "tab", tab: "about" },
    fields: ["Brandon Cheng", "about home", aboutLine],
    action: { type: "section", tab: "about" },
  },
  {
    id: "education",
    title: "Education",
    subtitle: education.school,
    group: "About me",
    glyph: { kind: "tab", tab: "education" },
    fields: [education.school],
    action: { type: "section", tab: "education" },
  },
  ...experiences.map((entry) => ({
    id: entry.id,
    title: entry.company,
    subtitle: entry.role,
    group: "Experience",
    glyph: { kind: "tab" as const, tab: entry.id },
    fields: [entry.date, entry.technologies, ...entry.contributions, entry.impact],
    action: { type: "section" as const, tab: entry.id },
  })),
  ...hackathonEntries.map((entry) => ({
    id: entry.id,
    title: entry.name,
    subtitle: entry.date,
    group: "Hackathons",
    glyph: { kind: "tab" as const, tab: entry.id },
    fields: [entry.description, entry.technologies],
    action: { type: "section" as const, tab: entry.id },
  })),
  {
    id: "projects",
    title: "Projects",
    subtitle: projectsFolder?.tabs.map((tab) => tab.label).join(" · ") ?? "",
    group: "Projects",
    glyph: { kind: "folder" },
    fields: [],
    action: { type: "section", tab: projectEntries[0].id },
  },
  ...projectEntries.map((entry) => ({
    id: entry.id,
    title: entry.name,
    subtitle: entry.date,
    group: "Projects",
    glyph: { kind: "tab" as const, tab: entry.id },
    fields: [entry.description, entry.technologies],
    action: { type: "section" as const, tab: entry.id },
  })),
];

const actionItems: SearchItem[] = [
  {
    id: "github",
    title: "Open GitHub",
    subtitle: contact.github.replace("https://", ""),
    group: "Actions",
    glyph: { kind: "icon", name: "github" },
    fields: ["code repositories"],
    action: { type: "link", href: contact.github, newTab: true },
  },
  {
    id: "linkedin",
    title: "Open LinkedIn",
    subtitle: contact.linkedin.replace("https://", ""),
    group: "Actions",
    glyph: { kind: "icon", name: "linkedin" },
    fields: ["profile connect"],
    action: { type: "link", href: contact.linkedin, newTab: true },
  },
  {
    id: "resume",
    title: "Open resume",
    subtitle: "PDF",
    group: "Actions",
    glyph: { kind: "icon", name: "resume" },
    fields: ["cv résumé"],
    action: { type: "link", href: contact.resume, newTab: true },
  },
  ...(contact.email
    ? [
        {
          id: "email",
          title: "Email me",
          subtitle: contact.email,
          group: "Actions",
          glyph: { kind: "icon" as const, name: "email" as const },
          fields: ["contact mail"],
          action: { type: "link" as const, href: `mailto:${contact.email}`, newTab: false },
        },
      ]
    : []),
];

export const searchItems = [...sectionItems, ...actionItems];

const suggestionIds = ["paypal", "kalshi", "projects", "resume"];

export const suggestions: SearchResult[] = suggestionIds.flatMap((id) => {
  const item = searchItems.find((entry) => entry.id === id);
  return item ? [{ item, snippet: null }] : [];
});

export function queryTokens(query: string) {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

function snippetAround(text: string, token: string) {
  const index = text.toLowerCase().indexOf(token);
  if (index < 0) return null;
  let start = Math.max(0, index - 28);
  let end = Math.min(text.length, index + token.length + 52);
  if (start > 0) start = text.indexOf(" ", start) + 1 || start;
  if (end < text.length) end = text.lastIndexOf(" ", end) > index ? text.lastIndexOf(" ", end) : end;
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

export function search(query: string): SearchResult[] {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return suggestions;
  const phrase = tokens.join(" ");

  return searchItems
    .map((item, order) => {
      const title = item.title.toLowerCase();
      const header = `${title} ${item.subtitle} ${item.group}`.toLowerCase();
      const haystack = `${header} ${item.fields.join(" ")}`.toLowerCase();
      if (!tokens.every((token) => haystack.includes(token))) return null;

      let score = 3;
      if (title.startsWith(phrase)) score = 0;
      else if (tokens.every((token) => title.includes(token))) score = 1;
      else if (tokens.every((token) => header.includes(token))) score = 2;

      const snippet =
        score === 3
          ? item.fields
              .map((field) => snippetAround(field, tokens.find((token) => !header.includes(token)) ?? tokens[0]))
              .find(Boolean) ?? null
          : null;
      return { item, snippet, score, order };
    })
    .filter((result) => result !== null)
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .map(({ item, snippet }) => ({ item, snippet }));
}
