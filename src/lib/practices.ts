export type Practice = {
  readonly id: string;
  /** Zero-padded ordinal shown in the card. */
  readonly ord: string;
  /** The single word that carries the card. */
  readonly word: string;
  /** Full service name, used for labels and compact screens. */
  readonly discipline: string;
  readonly headline: string;
  readonly summary: string;
  readonly capabilities: readonly string[];
  readonly href: string;
};

const SITE = "https://www.nexlevr.app";

export const contactHref = "https://wa.me/917603914829?text=Hi%20NexLevr";

export const practices: readonly Practice[] = [
  {
    id: "automate",
    ord: "01",
    word: "Automate",
    discipline: "AI agents and automation",
    headline: "Your business, running on autopilot.",
    summary:
      "AI agents and automated workflows that handle sales, support and operations around the clock, so your team scales output without scaling headcount.",
    capabilities: ["AI agents", "Workflow automation", "AI copilots"],
    href: `${SITE}/ai-automation`,
  },
  {
    id: "elevate",
    ord: "02",
    word: "Elevate",
    discipline: "AI-powered brands and digital experiences",
    headline: "Brands customers can't scroll past.",
    summary:
      "Identity, websites and launch films made faster and sharper with AI, crafted to win trust in seconds and convert attention into customers.",
    capabilities: ["Brand identity", "High-converting websites", "AI visuals"],
    href: `${SITE}/branding-and-web-design`,
  },
  {
    id: "amplify",
    ord: "03",
    word: "Amplify",
    discipline: "AI marketing and growth",
    headline: "Growth that compounds.",
    summary:
      "AI content engines, targeted campaigns and data-driven funnels that put your brand in front of the right buyers and turn reach into revenue.",
    capabilities: [
      "AI content engines",
      "Performance campaigns",
      "Revenue funnels",
    ],
    href: `${SITE}/ai-marketing`,
  },
  {
    id: "build",
    ord: "04",
    word: "Build",
    discipline: "Custom AI products and systems",
    headline: "Your own AI, built on your data.",
    summary:
      "Custom AI platforms, intelligent dashboards and AI-native products engineered around your data, giving you an edge competitors can't copy.",
    capabilities: [
      "Custom AI platforms",
      "Intelligent dashboards",
      "AI strategy",
    ],
    href: `${SITE}/custom-ai-products`,
  },
];
