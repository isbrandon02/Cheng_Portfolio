export const education = {
  school: "Duke University",
} as const;

export const aboutLine =
  "Previously built ML pipelines at PayPal and automation software at Kalshi.";

export const contact = {
  github: "https://github.com/isbrandon02",
  linkedin: "https://linkedin.com/in/bcheng1102",
  /** Add the PDF at public/resume.pdf. */
  resume: "/resume.pdf",
  /** "Email me" stays hidden in search until this is filled in. */
  email: "",
};

export const pinnedLinks = [
  { label: "GitHub", icon: "github", href: contact.github },
  { label: "LinkedIn", icon: "linkedin", href: contact.linkedin },
  { label: "Resume", icon: "resume", href: contact.resume },
] as const;

export const sidebarFolders = [
  {
    id: "home",
    label: "Home",
    tabs: [{ id: "about", label: "Home", subtitle: "Portfolio" }],
  },
  {
    id: "about-me",
    label: "About me",
    tabs: [{ id: "education", label: "Education", subtitle: education.school }],
  },
  {
    id: "experience",
    label: "Experience",
    tabs: [
      { id: "paypal", label: "PayPal", subtitle: "Software Engineer Intern" },
      { id: "kalshi", label: "Kalshi", subtitle: "Markets Engineer Intern" },
      { id: "duke-it", label: "Duke IT Security Office", subtitle: "Full-Stack Software Engineer Intern" },
    ],
  },
  {
    id: "hackathons",
    label: "Hackathons",
    tabs: [{ id: "cuhackit", label: "CUhackit", subtitle: "February 2026" }],
  },
  {
    id: "projects",
    label: "Projects",
    tabs: [
      { id: "chameleon", label: "Chameleon", subtitle: "February 2026" },
      { id: "mips-cpu", label: "MIPS CPU", subtitle: "March 2025" },
    ],
  },
] as const;

export type PortfolioTabId = (typeof sidebarFolders)[number]["tabs"][number]["id"];
export type PortfolioFolderId = (typeof sidebarFolders)[number]["id"];

export const portfolioTabs = sidebarFolders.flatMap((folder) =>
  folder.tabs.map((tab) => ({ ...tab, folderId: folder.id })),
);

export function isPortfolioTabId(value: string): value is PortfolioTabId {
  return portfolioTabs.some((tab) => tab.id === value);
}

export const experiences = [
  {
    id: "paypal",
    company: "PayPal",
    role: "Software Engineer Intern",
    date: "May — August 2026",
    timelineDate: "May – Aug 2026",
    endOrder: 202608,
    technologies: "Python · BigQuery · Ridge · LightGBM",
    contributions: [
      "Built a config-driven Python pipeline to ingest BigQuery transactions, refresh forecasts hourly, retrain weekly, and publish results for treasury dashboards.",
      "Fixed production data leakage by restricting merchant ranking to pre-origin transactions and validating against 553 rolling-origin backtests.",
    ],
    impact: "Deployed ACH and Visa Direct forecasting models, raising accuracy from 60% to 92% and reducing liquidity buffers by $2M across $38M+ in daily volume.",
    story: [
      "I built a config-driven Python pipeline that ingests BigQuery transactions, refreshes forecasts hourly, retrains weekly, and publishes results for treasury dashboards.",
      "I fixed production data leakage by restricting merchant ranking to transactions from before each forecast origin and validating the change against 553 rolling-origin backtests.",
      "The ACH and Visa Direct models raised accuracy from 60% to 92% and reduced liquidity buffers by $2M across more than $38M in daily volume.",
    ],
    website: "https://www.paypal.com/",
    metric: { value: "60% → 92%", label: "Forecast accuracy" },
    highlights: [
      "Built a config-driven pipeline that refreshes treasury forecasts hourly.",
      "Fixed production data leakage across 553 rolling-origin backtests.",
    ],
  },
  {
    id: "kalshi",
    company: "Kalshi",
    role: "Markets Engineer Intern",
    date: "December 2025 — May 2026",
    timelineDate: "Dec 2025 – May 2026",
    endOrder: 202605,
    technologies: "Python · WhisperX · Streamlit · PyTorch · CUDA",
    contributions: [
      "Built an automated settlement system for mention markets using WhisperX to transcribe and verify broadcast content.",
      "Shipped a Streamlit audit dashboard with keyword search and direct jumps to transcript timestamps, reducing manual resolution time by 25%.",
    ],
    impact: "Accelerated one-hour media processing from 15 minutes to under 2 minutes with CUDA GPU inference and tuned PyTorch batches; the system handled 70+ hours of weekly broadcast content for markets processing $3M+ daily.",
    story: [
      "I built an automated settlement system for mention markets that uses WhisperX to transcribe broadcast content and verify what was said.",
      "I shipped a Streamlit audit dashboard with keyword search and direct jumps to transcript timestamps, reducing manual resolution time by 25%.",
      "CUDA GPU inference and tuned PyTorch batches brought one-hour media processing from 15 minutes to under 2 minutes. The system handled more than 70 hours of weekly broadcast content for markets processing more than $3M daily.",
    ],
    website: "https://kalshi.com/",
    metric: { value: "15 min → <2 min", label: "Per hour of media" },
    highlights: [
      "Automated mention-market settlement with WhisperX transcription.",
      "Shipped an audit dashboard that cut manual resolution time by 25%.",
    ],
  },
  {
    id: "duke-it",
    company: "Duke IT Security Office",
    role: "Full-Stack Software Engineer Intern",
    date: "May — July 2025",
    timelineDate: "May – Jul 2025",
    endOrder: 202507,
    technologies: "FastAPI · Splunk · Docker · Podman",
    contributions: [
      "Built a FastAPI service that enriched security alerts by correlating Splunk logs with internal APIs.",
      "Containerized and deployed the service with Docker and Podman for Duke’s restricted virtual-machine environment.",
    ],
    impact: "Automated enrichment for 1,200+ daily alerts and reduced manual multi-tool lookups by 75%.",
    story: [
      "I built a FastAPI service that enriched security alerts by correlating Splunk logs with internal APIs.",
      "Duke’s virtual machines were restricted, so I containerized the service and deployed it with Docker and Podman in that environment.",
      "The service automated enrichment for more than 1,200 daily alerts and reduced manual multi-tool lookups by 75%.",
    ],
    website: "https://duke.edu/",
    metric: { value: "75%", label: "Fewer manual lookups" },
    highlights: [
      "Enriched security alerts by correlating Splunk logs with internal APIs.",
      "Deployed with Docker and Podman in Duke’s restricted VM environment.",
    ],
  },
] as const;

export const hackathonEntries = [
  {
    id: "cuhackit",
    name: "CUhackit",
    date: "February 2026",
    description: "Built Chameleon, an AI-assisted video sponsorship platform that won two tracks.",
    technologies: "AWS · TwelveLabs · Runway · React · FastAPI",
  },
] as const;

export const projectEntries = [
  {
    id: "chameleon",
    name: "Chameleon",
    date: "February 2026",
    description: "An event-driven platform that detects natural ad insertion scenes in video and creates scene-preserving edits. A React marketplace lets creators review brand offers and trigger AI video edits.",
    technologies: "AWS EventBridge · Lambda · DynamoDB · S3 · TwelveLabs · Runway · React · FastAPI",
  },
  {
    id: "mips-cpu",
    name: "16-bit MIPS-Style CPU in Logisim",
    date: "March 2025",
    description: "Designed a 16-bit CPU with a full R/I/J instruction set, custom ALU, ripple-carry adder, barrel shifter, and an 8-register file. Verified it with a 16-instruction test program and ROM/RAM, TTY, and keyboard I/O.",
    technologies: "Logisim · Digital logic · MIPS",
  },
] as const;
