/**
 * Every word on the site lives here.
 *
 * Anything in [square brackets] is a placeholder to fill in. Links that still contain a
 * placeholder are never rendered as real links, so nothing on the live site is broken meanwhile.
 */

export type Details = { built: string; problem: string; result: string };

export type Job = {
  id: "duke" | "kalshi" | "paypal";
  place: string;
  company: string;
  role: string;
  dates: string;
  description: string;
  /** One line for the short version. */
  short: string;
  tools: string[];
  /** Describes the drawing for screen readers. */
  drawing: string;
  details: Details;
};

export type Link = { label: string; href: string };

export type Project = {
  id: string;
  name: string;
  date: string;
  description: string;
  tools: string[];
  details: Details;
  links?: Link[];
};

export const isPlaceholder = (value: string) => /\[[^\]]*\]/.test(value);

/** Newest first. */
const jobs: Job[] = [
  {
    id: "paypal",
    place: "San Jose, California",
    company: "PayPal",
    role: "Software Engineer Intern",
    dates: "May–Aug 2026",
    description:
      "Built an hourly forecasting pipeline for treasury dashboards, raising forecast accuracy from 60% to 92%.",
    short: "Raised treasury forecast accuracy from 60% to 92%.",
    tools: ["Python", "BigQuery", "Ridge", "LightGBM"],
    drawing: "Line drawing of San Jose City Hall with palm trees, hills and a red sun.",
    details: {
      built:
        "A config-driven Python pipeline that ingests BigQuery transactions, refreshes forecasts hourly, retrains weekly and publishes to treasury dashboards.",
      problem:
        "Production data was leaking into merchant ranking. I restricted it to transactions from before each forecast and checked the fix with 553 rolling-origin backtests.",
      result: "ACH and Visa Direct forecast accuracy rose from 60% to 92%, and liquidity buffers fell by $2M.",
    },
  },
  {
    id: "kalshi",
    place: "New York (remote)",
    company: "Kalshi",
    role: "Markets Engineer Intern",
    dates: "Dec 2025–May 2026",
    description:
      "Automated settlement for mention markets with WhisperX, taking an hour of media from 15 minutes to under 2.",
    short: "Cut transcribing an hour of media from 15 minutes to under 2.",
    tools: ["Python", "WhisperX", "PyTorch", "CUDA", "Streamlit"],
    drawing: "Line drawing of the Brooklyn Bridge and the New York skyline, with a red train crossing.",
    details: {
      built:
        "A settlement system that transcribes broadcasts and verifies what was said, plus a Streamlit audit dashboard with keyword search and jumps to transcript timestamps.",
      problem:
        "An hour of media took 15 minutes to process. CUDA inference and tuned PyTorch batches brought that under 2.",
      result: "More than 70 hours of broadcasts handled a week, with manual resolution time down 25%.",
    },
  },
  {
    id: "duke",
    place: "Durham, North Carolina",
    company: "Duke IT Security Office",
    role: "Full-Stack Software Engineer Intern",
    dates: "May–Jul 2025",
    description:
      "Enriched security alerts by correlating Splunk logs with internal APIs, cutting manual lookups by 75%.",
    short: "Cut manual lookups for security alerts by 75%.",
    tools: ["Splunk", "Internal APIs"],
    drawing: "Line drawing of Duke Chapel, with one stained glass window in red.",
    details: {
      built: "A FastAPI service that enriches security alerts by correlating Splunk logs with internal APIs.",
      problem:
        "Duke's virtual machines were restricted, so I containerized the service and deployed it with Docker and Podman.",
      result: "Automatic enrichment for more than 1,200 alerts a day and 75% fewer manual lookups.",
    },
  },
];

/** Newest first. */
const projects: Project[] = [
  {
    id: "coride",
    name: "CoRide",
    date: "HooHacks 2026",
    description: "A carpooling app that matches coworkers by route and schedule, and shows the money and CO₂ they save.",
    tools: ["React", "FastAPI", "SQLite", "Google Maps API"],
    details: {
      built:
        "With a team of four, an app covering the whole shared commute: matching, ride requests, chat and impact tracking.",
      problem:
        "Matching real routes accurately and fast. We turned each commute into GPS points, then scored pairs on route overlap and timing.",
      result: "A complete product, with a leaderboard, badges and weekly goals to make carpooling a habit.",
    },
    links: [
      { label: "GitHub", href: "https://github.com/isbrandon02/CoRide" },
      { label: "Devpost", href: "https://devpost.com/software/pending-4kfahc" },
    ],
  },
  {
    id: "gesturify",
    name: "Gesturify",
    date: "Duke AI Hackathon 2025",
    description: "A platform for learning American Sign Language that reads your signs through a webcam.",
    tools: ["Python", "React", "FastAPI", "Firebase", "MediaPipe"],
    details: {
      built:
        "Real-time sign recognition from 21 hand landmarks at 10 frames a second, using MediaPipe and a Random Forest classifier, with learning pathways and leaderboards.",
      problem:
        "Judging how well someone signs, not only which sign it is. A similarity score compares hand landmarks, weighted by how visible each one is.",
      result: "Won 1st overall, with automatic feedback on how well you sign.",
    },
  },
  {
    id: "gotcha",
    name: "Gotcha!",
    date: "HooHacks 2025",
    description: "Drones that scan campus parking lots and flag unregistered cars.",
    tools: ["React", "Express", "MongoDB", "YOLOv5", "OpenCV", "ROS", "MiDaS", "ORB-SLAM"],
    details: {
      built:
        "With a team of three, a dashboard that sends drones over UVA lots, reads plates and maps violations.",
      problem:
        "The camera couldn't sense depth, so we estimated it with MiDaS and built occupancy grids to spot obstacles.",
      result: "Plate reading and obstacle detection in real time, using only a basic drone.",
    },
    links: [
      { label: "GitHub", href: "https://github.com/isbrandon02/Hoo-s_Parking" },
      { label: "Devpost", href: "https://devpost.com/software/gotcha-2l13am" },
      { label: "Video", href: "https://youtu.be/AA3VBaMwI-4" },
    ],
  },
  {
    id: "mips-cpu",
    name: "16-bit MIPS-style CPU",
    date: "Mar 2025",
    description: "A processor with a full R/I/J instruction set, built gate by gate.",
    tools: ["Logisim", "Digital logic", "MIPS"],
    details: {
      built: "A custom ALU, ripple-carry adder, barrel shifter and 8-register file.",
      problem: "[A problem you hit on the CPU]",
      result: "Verified with a 16-instruction test program and ROM/RAM, TTY and keyboard I/O.",
    },
  },
  {
    id: "chameleon",
    name: "Chameleon",
    date: "CUhackit 2025",
    description: "An AI-assisted video sponsorship platform that finds natural places for ads.",
    tools: ["AWS", "TwelveLabs", "Runway", "React", "FastAPI"],
    details: {
      built:
        "An event-driven platform that detects scenes suited to ad placement and makes scene-preserving edits, with a React marketplace where creators review brand offers.",
      problem: "We struggled to find the best way to use AI to replace an object inside a video.",
      result: "Won two tracks at CUhackit.",
    },
  },
];

export const site = {
  name: "Brandon Cheng",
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
    /** The file is in public/. */
    resume: "/Brandon_Cheng_Resume.pdf",
  },
  linkLabels: { email: "Email me", github: "GitHub", linkedin: "LinkedIn", resume: "Resume" },

  intro: {
    role: "Software Engineer · Duke University",
  },

  /** One swipe to the right of the name. Jobs and links are added to it. */
  short: {
    id: "short-version",
    title: "The short version",
    back: "Back",
    blocks: [
      { title: "Duke University", lines: ["B.S. in Computer Science, ML/AI", "Graduating May 2028, GPA 3.82"] },
      { title: "Skills", lines: ["Python, Java, TypeScript, C++, SQL", "PyTorch, FastAPI, React, AWS, Docker"] },
    ],
  },

  sections: [
    { id: "about", title: "About" },
    { id: "experience", title: "Experience" },
    { id: "projects", title: "Projects" },
    { id: "contact", title: "Contact" },
  ],

  jobs,
  projects,

  detailLabels: {
    toggle: "Details",
    built: "What I built",
    problem: "A problem I hit",
    result: "The result",
    tools: "Tools",
    links: "Links",
  },

  about: {
    line: "Previously built ML pipelines at PayPal and automation software at Kalshi.",
    drawing:
      "Line drawing of my desk: my MacBook with a Duke Class of 2028 sticker and two teddy bears in Duke and NYU sweaters, beside a red lamp, books and a mug.",
    /** Names of the buttons on the drawing, for screen readers. */
    desk: { close: "Close the MacBook", open: "Open the MacBook", off: "Turn off the lamp", on: "Turn on the lamp" },
    /** "facts" are listed one per line, "skills" run on. */
    facts: [
      {
        title: "Duke University",
        note: "Graduating May 2028",
        items: ["B.S. in Computer Science", "ML/AI concentration", "GPA 3.82"],
      },
      {
        title: "Coursework",
        items: [
          "Data Structures & Algorithms",
          "Computer Architecture",
          "Database Systems",
          "Linear Algebra",
          "Elements of Machine Learning",
          "Intro to Artificial Intelligence",
        ],
      },
    ],
    skills: [
      { title: "Languages", items: ["Python", "Java", "TypeScript", "JavaScript", "C", "C++", "SQL"] },
      {
        title: "Frameworks",
        items: ["FastAPI", "React", "Node.js", "Express", "Pandas", "NumPy", "scikit-learn", "XGBoost", "PyTorch"],
      },
      {
        title: "Tools",
        items: ["Git", "Docker", "Podman", "CI/CD", "AWS", "BigQuery", "PostgreSQL", "MongoDB", "Firebase", "CUDA"],
      },
    ],
  },

  /** Where the line stops. */
  next: "Next stop: [Summer 2027]",

  form: {
    kindLegend: "What's this about?",
    kinds: ["Internship", "Full-time", "Just saying hi"],
    name: "Name",
    email: "Email",
    message: "Message",
    honeypot: "Leave this field empty",
    submit: "Send message",
    sending: "Sending…",
    sent: "Message sent. I'll be in touch.",
    errors: {
      summary: "Please check the fields marked below.",
      name: "Please add your name.",
      email: "Please add a valid email address.",
      message: "Please write a short message.",
      tooLong: "Please keep this shorter.",
      failed: "Your message didn't go through. Please try again in a minute.",
    },
    mailto: {
      note: "This form can't send right now, so your message wasn't sent. You can email it instead.",
      link: "Open this message in your email app",
      unavailable: "This form can't send right now, so your message wasn't sent. Please reach me on LinkedIn.",
    },
  },

  search: {
    button: "Search",
    title: "Search this site",
    placeholder: "Search jobs, projects, links…",
    empty: "No results",
    emptyHint: "Try “PayPal” or “resume”.",
    hint: "↑↓ to move · Enter to open · Esc to close",
    groups: { section: "Section", job: "Experience", project: "Project", action: "Link" },
  },

  ui: { skip: "Skip to content", navLabel: "Main", older: "Older", newer: "Newer" },
};
