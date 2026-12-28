import type { CSSProperties } from "react";

export const WHATSAPP_URL =
  "https://wa.me/916305829190?text=Hi%20FLEX%20LIFESTYLE%2C%20I%27d%20like%20to%20talk%20about%20a%20project.";

export const HERO_CHIPS = [
  "Mobile apps",
  "Websites",
  "CRM",
  "WhatsApp bots",
  "Call bots",
] as const;

export const MARQUEE_ITEMS = [
  "React Native",
  "Next.js",
  "Node.js",
  "TypeScript",
  "PostgreSQL",
  "Redis",
  "Expo",
  "WebSockets",
] as const;

export interface SelectedWorkItem {
  index: string;
  meta: string;
  titleLines: [string, string];
  description: string;
  ctaLabel: string;
  href: string;
  external: boolean;
  stickyTop: string;
  background: string;
  metaColor?: string;
  shotBackground: string;
  shotLabel: string;
  shotLabelColor: string;
}

export const SELECTED_WORK: SelectedWorkItem[] = [
  {
    index: "01",
    meta: "01 \u00a0Mobile app \u00a0/\u00a0 Restaurants",
    titleLines: ["Table", "Secret"],
    description:
      "QR-based menus and ordering for restaurants, built in React Native. Fast, app-free table flows from scan to kitchen ticket.",
    ctaLabel: "Ask about Table Secret",
    href: WHATSAPP_URL,
    external: true,
    stickyTop: "96px",
    background: "#e2c48d",
    metaColor: "#111110",
    shotBackground: "#111110",
    shotLabel: "Interactive preview",
    shotLabelColor: "#e8e6df",
  },
  {
    index: "02",
    meta: "02 \u00a0Mobile app \u00a0/\u00a0 Fitness",
    titleLines: ["Zono", "Fit"],
    description:
      "Users turn money into credits and walk into any partner gym. Live on Google Play.",
    ctaLabel: "Visit zonofit.app",
    href: "https://zonofit.app",
    external: true,
    stickyTop: "112px",
    background: "#f4f2ec",
    shotBackground: "#e2c48d",
    shotLabel: "Live screenshots",
    shotLabelColor: "#111110",
  },
];

export interface ProjectScreenshot {
  src: string;
  alt: string;
  animationDelay?: string;
}

export interface ShowcaseProject {
  href: string;
  domain: string;
  category: string;
  title: string;
  description: string;
  screenshots: [ProjectScreenshot] | [ProjectScreenshot, ProjectScreenshot];
  style: CSSProperties & {
    "--z": string;
    "--d": string;
    "--dl": string;
  };
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    href: "https://zonofit.app",
    domain: "zonofit.app",
    category: "Website",
    title: "ZonoFit",
    description:
      "Website for ZonoFit, the gym access app where users turn money into credits and use them at any partner gym. The app is live on Google Play.",
    screenshots: [
      { src: "/img/zono-a.jpg", alt: "ZonoFit website" },
      {
        src: "/img/zono-b.jpg",
        alt: "ZonoFit website, second view",
        animationDelay: "-1s",
      },
    ],
    style: {
      left: "4%",
      top: "60px",
      "--z": "90px",
      "--d": "10s",
      "--dl": "-1s",
    },
  },
  {
    href: "https://synascolection.com",
    domain: "synascolection.com",
    category: "Online store",
    title: "Syna's Collection",
    description:
      "Online store for a brand selling handcrafted silver and Indian jewellery in the USA.",
    screenshots: [
      {
        src: "/img/syna-a.jpg",
        alt: "Syna's Collection homepage with a turquoise silver necklace",
      },
      {
        src: "/img/syna-b.jpg",
        alt: "Syna's Collection homepage with a gold kundan necklace",
      },
    ],
    style: {
      left: "54%",
      top: "100px",
      "--z": "-130px",
      "--d": "9s",
      "--dl": "0s",
    },
  },
  {
    href: "https://www.sainicahealthcare.com",
    domain: "sainicahealthcare.com",
    category: "Pharma website",
    title: "Sainica Healthcare",
    description:
      "Website for a pharmaceutical company in Ahmedabad, with its product portfolio, therapeutic areas and an enquiry form.",
    screenshots: [
      { src: "/img/sainica-a.jpg", alt: "Sainica Healthcare homepage" },
    ],
    style: {
      left: "10%",
      top: "620px",
      "--z": "-40px",
      "--d": "11s",
      "--dl": "-3s",
    },
  },
  {
    href: "https://badrikedardevelopers.com",
    domain: "badrikedardevelopers.com",
    category: "Real estate website",
    title: "Badri Kedar Developers",
    description:
      "Website for a real estate company selling residential plots in Uttarakhand.",
    screenshots: [
      { src: "/img/badri-a.jpg", alt: "Badri Kedar Developers homepage" },
      {
        src: "/img/badri-b.jpg",
        alt: "Badri Kedar Developers homepage, second view",
        animationDelay: "-2s",
      },
    ],
    style: {
      left: "58%",
      top: "660px",
      "--z": "130px",
      "--d": "10s",
      "--dl": "-6s",
    },
  },
  {
    href: "https://hotelkamalresidency.com",
    domain: "hotelkamalresidency.com",
    category: "Hotel website",
    title: "Hotel Kamal Residency",
    description:
      "Hotel and restaurant site in Tehri Garhwal with rooms, gallery and WhatsApp booking.",
    screenshots: [
      { src: "/img/hotel-a.jpg", alt: "Hotel Kamal Residency website" },
      {
        src: "/img/hotel-b.jpg",
        alt: "Hotel Kamal Residency website, second view",
        animationDelay: "-6s",
      },
    ],
    style: {
      left: "4%",
      top: "1180px",
      "--z": "60px",
      "--d": "8s",
      "--dl": "-2s",
    },
  },
  {
    href: "https://publixoai.com",
    domain: "publixoai.com",
    category: "AI product",
    title: "Publixo AI",
    description:
      "AI tool that drafts a full manuscript from a title and description and exports it as PDF or DOCX.",
    screenshots: [
      { src: "/img/publixo-a.jpg", alt: "Publixo AI website" },
      {
        src: "/img/publixo-b.jpg",
        alt: "Publixo AI website, second view",
        animationDelay: "-3s",
      },
    ],
    style: {
      left: "54%",
      top: "1210px",
      "--z": "-90px",
      "--d": "12s",
      "--dl": "-4s",
    },
  },
  {
    href: "https://crmbkd.com",
    domain: "crmbkd.com",
    category: "Web app / CRM",
    title: "BKD CRM",
    description:
      "Ledger-style CRM used by Badri Kedar Developers for sales and management.",
    screenshots: [
      {
        src: "/img/crm-a.jpg",
        alt: "BKD CRM leads workspace with filters and funnel stages",
      },
    ],
    style: {
      left: "10%",
      top: "1740px",
      "--z": "50px",
      "--d": "9.5s",
      "--dl": "-7s",
    },
  },
];

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
}

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: "01",
    title: "Websites",
    description: "Fast sites with booking and enquiry flows that convert.",
  },
  {
    index: "02",
    title: "Mobile apps",
    description: "iOS and Android from one React Native codebase.",
  },
  {
    index: "03",
    title: "Backends",
    description: "APIs, databases, payments and realtime systems.",
  },
  {
    index: "04",
    title: "Automation",
    description: "WhatsApp bots, AI agents and CRM follow-ups.",
  },
  {
    index: "05",
    title: "SEO",
    description:
      "Technical SEO, Google Business profile and local search, so customers find you.",
  },
  {
    index: "06",
    title: "Instagram and social",
    description: "Profile setup, content, posting and community handling.",
  },
  {
    index: "07",
    title: "Digital marketing",
    description: "Google and Meta ads, WhatsApp, SMS and email campaigns.",
  },
  {
    index: "08",
    title: "Branding and content",
    description: "Brand identity, social creatives and product content.",
  },
];

export const STATS = [
  { value: "4", label: "People in the team" },
  { value: "29", label: "Public GitHub repos" },
  { value: "Top 10", label: "Hackathon finish" },
] as const;

export const FOOTER_LINKS = [
  { label: "jamanrao@gmail.com", href: "mailto:jamanrao@gmail.com", external: false },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/amanraoj", external: true },
  { label: "GitHub", href: "https://github.com/jamanrao-beep", external: true },
  { label: "WhatsApp", href: WHATSAPP_URL, external: true },
] as const;
