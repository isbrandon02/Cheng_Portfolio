/**
 * Every word on the site lives here.
 *
 * Anything in [square brackets] is a placeholder to fill in. Links that still
 * contain a placeholder are never rendered as real links: they point to the
 * contact sheet instead, so nothing on the live site is broken meanwhile.
 */

export type SheetId = "cover" | "about" | "experience" | "projects" | "contact";
export type DishSection = "experience" | "projects";

export type Ticket = { built: string; problem: string; result: string };

export type Course = {
  id: string;
  course: string;
  company: string;
  role: string;
  dates: string;
  description: string;
  tools: string[];
  ticket: Ticket;
};

export type Project = {
  id: string;
  /** Takeout-style menu code, e.g. "C1". */
  code: string;
  name: string;
  date: string;
  description: string;
  tools: string[];
  chefsPick?: boolean;
  ticket: Ticket;
};

export type SheetHeading = { title: string; zh: string; subtitle: string };

export const isPlaceholder = (value: string) => /\[[^\]]*\]/.test(value);

export const site = {
  name: "Brandon Cheng",
  shortName: "B. Cheng",
  meta: {
    title: "Brandon Cheng · Software Engineer",
    description:
      "Portfolio of Brandon Cheng, software engineer at Duke University. Previously at PayPal and Kalshi.",
  },

  links: {
    /** Public address, used for "Email me" and the mailto fallback. */
    email: "[your@email.com]",
    github: "https://github.com/isbrandon02",
    linkedin: "https://linkedin.com/in/bcheng1102",
    /** Add public/resume.pdf, then change this to "/resume.pdf". */
    resume: "[/resume.pdf]",
  },

  nav: [
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "projects", label: "Projects" },
    { id: "contact", label: "Contact" },
  ] satisfies { id: SheetId; label: string }[],

  sheetNames: {
    cover: "Cover",
    about: "About",
    experience: "Experience",
    projects: "Projects",
    contact: "Contact",
  } satisfies Record<SheetId, string>,

  runningFooter: "Brandon Cheng · Menu",

  cover: {
    label: "No. 001 · Portfolio",
    subtitle: "Software Engineer · Duke University",
    line: "Previously built ML pipelines at PayPal and automation software at Kalshi.",
    openTag: "Open · [Summer 2027]",
    strip: ["Order No. 001", "Dine in / Take out", "Served by Brandon"],
    storefrontAlt:
      "Line drawing of New City, my parents' takeout restaurant: a long, low brick storefront with a metal roof, wide windows, a glass door and a potted plant at each end.",
    doorLabel: "Open the door and go to About",
  },

  about: {
    heading: { title: "About", zh: "关于", subtitle: "The house" } satisfies SheetHeading,
    paragraph:
      "I grew up working the counter at my family's takeout restaurant, where a small team kept things fast, accurate and calm. I try to build software the same way.",
    rows: [
      { label: "Education", value: "Duke University, B.S. Computer Science, [year]" },
      { label: "Languages", value: "[list]" },
      { label: "Focus", value: "[list]" },
      { label: "Coursework", value: "[list]" },
    ],
  },

  experience: {
    heading: { title: "Experience", zh: "经历", subtitle: "Set menu" } satisfies SheetHeading,
    footer: "Full resume available on request",
    courses: [
      {
        id: "duke",
        course: "First course",
        company: "Duke IT Security Office",
        role: "Full-Stack Software Engineer Intern",
        dates: "May–Jul 2025",
        description:
          "Enriched security alerts by correlating Splunk logs with internal APIs, cutting manual lookups by 75%.",
        tools: ["Splunk", "Internal APIs"],
        ticket: {
          built: "A FastAPI service that enriches security alerts by correlating Splunk logs with internal APIs.",
          problem:
            "Duke's virtual machines were restricted, so I containerized the service and deployed it with Docker and Podman.",
          result: "Automatic enrichment for more than 1,200 alerts a day and 75% fewer manual lookups.",
        },
      },
      {
        id: "kalshi",
        course: "Second course",
        company: "Kalshi",
        role: "Markets Engineer Intern",
        dates: "Dec 2025–May 2026",
        description:
          "Automated settlement for mention markets with WhisperX, taking an hour of media from 15 minutes to under 2.",
        tools: ["Python", "WhisperX", "PyTorch", "CUDA", "Streamlit"],
        ticket: {
          built:
            "A settlement system that transcribes broadcasts and verifies what was said, plus a Streamlit audit dashboard with keyword search and jumps to transcript timestamps.",
          problem:
            "An hour of media took 15 minutes to process. CUDA inference and tuned PyTorch batches brought that under 2.",
          result: "More than 70 hours of broadcasts handled a week, with manual resolution time down 25%.",
        },
      },
      {
        id: "paypal",
        course: "Main course",
        company: "PayPal",
        role: "Software Engineer Intern",
        dates: "May–Aug 2026",
        description:
          "Built an hourly forecasting pipeline for treasury dashboards, raising forecast accuracy from 60% to 92%.",
        tools: ["Python", "BigQuery", "Ridge", "LightGBM"],
        ticket: {
          built:
            "A config-driven Python pipeline that ingests BigQuery transactions, refreshes forecasts hourly, retrains weekly and publishes to treasury dashboards.",
          problem:
            "Production data was leaking into merchant ranking. I restricted it to transactions from before each forecast and checked the fix with 553 rolling-origin backtests.",
          result: "ACH and Visa Direct forecast accuracy rose from 60% to 92%, and liquidity buffers fell by $2M.",
        },
      },
    ] satisfies Course[],
  },

  projects: {
    heading: { title: "Projects", zh: "项目", subtitle: "House specials" } satisfies SheetHeading,
    chefsPick: "Chef's pick",
    // Codes are placeholders. Swap in the real ones from the New City menu.
    items: [
      {
        id: "chameleon",
        code: "C1",
        name: "Chameleon",
        date: "Feb 2026",
        description: "An AI-assisted video sponsorship platform that finds natural places for ads.",
        tools: ["AWS", "TwelveLabs", "Runway", "React", "FastAPI"],
        chefsPick: true,
        ticket: {
          built:
            "An event-driven platform that detects scenes suited to ad placement and makes scene-preserving edits, with a React marketplace where creators review brand offers.",
          problem: "[A problem you hit on Chameleon]",
          result: "Won two tracks at CUhackit.",
        },
      },
      {
        id: "project-2",
        code: "C2",
        name: "[Project two]",
        date: "[Date]",
        description: "[One-line description]",
        tools: ["[Tools]"],
        ticket: { built: "[What you built]", problem: "[A problem you hit]", result: "[The result]" },
      },
      {
        id: "project-3",
        code: "L4",
        name: "[Project three]",
        date: "[Date]",
        description: "[One-line description]",
        tools: ["[Tools]"],
        ticket: { built: "[What you built]", problem: "[A problem you hit]", result: "[The result]" },
      },
      {
        id: "project-4",
        code: "L7",
        name: "[Project four]",
        date: "[Date]",
        description: "[One-line description]",
        tools: ["[Tools]"],
        ticket: { built: "[What you built]", problem: "[A problem you hit]", result: "[The result]" },
      },
    ] as Project[],
  },

  contact: {
    heading: { title: "Contact", zh: "联系", subtitle: "Place an order" } satisfies SheetHeading,
    intro: "Hiring, building something, or just hungry for a chat? Fill out a slip.",
    details: ["Call to order: [number]", "Since [year]"],
    footer: "Thank you. Come again.",
    footerZh: "谢谢惠顾",
  },

  form: {
    title: "Order slip",
    number: "No. 001",
    kindLegend: "What can I get you?",
    kinds: ["Internship", "Full-time", "Just saying hi"],
    name: "Name",
    email: "Email",
    message: "Message",
    honeypot: "Leave this field empty",
    submit: "Send order",
    sending: "Sending…",
    errors: {
      summary: "A few things are missing from this order.",
      name: "Please add your name.",
      email: "Please add a valid email address.",
      message: "Please write a short message.",
      tooLong: "Please keep this shorter.",
      failed: "The order didn't go through. Please try again in a minute.",
    },
    mailto: {
      note: "The kitchen printer is offline, so this order wasn't sent. You can email it instead.",
      link: "Open this order in your email app",
      unavailable: "The kitchen printer is offline, so this order wasn't sent. Please reach me on LinkedIn.",
    },
    receipt: {
      title: "Order received.",
      body: "I'll be in touch.",
      fortuneLabel: "Your fortune",
      luckyLabel: "Lucky numbers",
      flip: "Turn over",
    },
  },

  /** Placeholder fortunes. Edit freely. */
  fortunes: [
    "The bug you seek is in the file you did not open.",
    "A test skipped today returns on Friday evening.",
    "You will soon delete code, and feel nothing but joy.",
    "He who names it temp2 will meet it again in production.",
    "Your next meeting could have been a commit message.",
    "Patience. The build was going to fail anyway.",
    "Someone will read your documentation. It will be you.",
    "Great fortune awaits behind a feature flag.",
  ],

  ticketLabels: {
    title: "Order ticket",
    built: "What I built",
    problem: "A problem I hit",
    result: "The result",
    tools: "Served with",
  },

  resumeLabel: "Resume (to go)",

  search: {
    button: "Search",
    title: "Search the menu",
    placeholder: "Search courses, projects, links…",
    empty: "No results",
    emptyHint: "Not on the menu. Try “PayPal” or “resume”.",
    hint: "↑↓ to move · Enter to open · Esc to close",
    groups: { section: "Section", experience: "Course", projects: "Project", action: "Action" },
    actions: { resume: "Open resume", email: "Email me", github: "GitHub", linkedin: "LinkedIn" },
  },

  receipt: {
    title: "Your receipt",
    total: "Total:",
    cta: "Let's talk",
  },

  ui: {
    skip: "Skip to the menu",
    navLabel: "Main",
    menu: "Menu",
    close: "Close",
    page: (n: number, name: string) => `Page ${n} of 5 · ${name}`,
  },
};
