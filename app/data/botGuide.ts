export type SectionId =
  | "top"
  | "capabilities"
  | "work"
  | "more"
  | "stats"
  | "contact";

export interface SectionGuide {
  id: SectionId;
  step: number;
  label: string;
  tag: string;
  bubble: string;
  detail: string;
}

export const WHATSAPP_NUMBER = "916305829190";

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const SECTION_ORDER: SectionId[] = [
  "top",
  "capabilities",
  "work",
  "more",
  "stats",
  "contact",
];

export const SECTION_GUIDES: Record<SectionId, SectionGuide> = {
  top: {
    id: "top",
    step: 1,
    label: "Top",
    tag: "001 · Welcome",
    bubble:
      "Hey! Move your cursor across the title, then follow me down for the honest tour.",
    detail:
      "We're FLEX LIFESTYLE — a small team of four building mobile apps, websites, CRMs, and automation. No agency layers: you talk directly to the people writing the code.",
  },
  capabilities: {
    id: "capabilities",
    step: 2,
    label: "Capabilities",
    tag: "002 · Capabilities",
    bubble:
      "Everything we ship sits along this path. Click any stop to trace what we do.",
    detail:
      "One tight crew handling the full loop: React Native apps, Next.js sites, APIs/payments, WhatsApp & AI call bots, plus SEO, social, ads, and branding. Less handoff chaos, faster shipping.",
  },
  work: {
    id: "work",
    step: 3,
    label: "Work",
    tag: "003 · Selected work",
    bubble:
      "Try adding dishes on Table Secret or flip through ZonoFit's live screens!",
    detail:
      "Table Secret makes QR restaurant ordering feel effortless in React Native. ZonoFit turns money into credits for partner gyms and is live on Google Play. Both cards are interactive — play around.",
  },
  more: {
    id: "more",
    step: 4,
    label: "Showcase",
    tag: "004 · Also built",
    bubble:
      "7 live sites ready to explore — switch between Stage view and Index view!",
    detail:
      "Filter by category, click any thumbnail to throw it onto the big spotlight stage, or flip to Index view to scan all 7 quickly — jewellery, pharma, real estate, hotel, AI tool, and a live CRM.",
  },
  stats: {
    id: "stats",
    step: 5,
    label: "Team",
    tag: "Studio snapshot",
    bubble:
      "4 builders, 29 public GitHub repos, Top 10 hackathon finish. Coffee budget: classified.",
    detail:
      "Staying a team of four is intentional. Decisions happen in minutes instead of calendar invites, code stays crisp, and you get straight answers whenever you message us.",
  },
  contact: {
    id: "contact",
    step: 6,
    label: "Contact",
    tag: "005 · Start a project",
    bubble:
      "That's the whole tour! Want to build something together? Pick a quick brief or say hi.",
    detail:
      "No long proposal forms required. Send a rough idea or voice note on WhatsApp and we'll reply straight from the team with honest thoughts and next steps.",
  },
};

export const FUNNY_INCIDENTS: string[] = [
  "True studio moment: once we spent 35 serious minutes 'debugging' a WhatsApp bot that stopped replying — until someone noticed the test phone was sitting on Airplane Mode. We laughed. Eventually.",
  "Staging confession: while testing Table Secret's QR ordering late at night, we accidentally fired 14 virtual plates of paneer tikka to Table 1. Very glad that wasn't hooked up to a real kitchen printer.",
  "Hardest engineering problem of the year wasn't PostgreSQL or WebSockets. It was a 22-minute debate over 8px vs 10px button border-radius. We compromised and picked 999px.",
  "Classic team-of-four incident: someone pushed a 'tiny 1-line CSS cleanup' and launched the navbar cleanly off the left side of every laptop screen for about 90 unforgettable seconds.",
];

export const PROJECT_STARTERS = [
  {
    id: "app",
    label: "Mobile App",
    reply:
      "Love it — we build iOS & Android from one React Native / Expo codebase (like ZonoFit & Table Secret). Tap below with your rough idea and we'll talk scope.",
    whatsapp: "Hi FLEX LIFESTYLE, I'm looking to build a mobile app.",
  },
  {
    id: "web",
    label: "Website / Store",
    reply:
      "Fast Next.js sites with booking, enquiry, or e-commerce flows — built to look sharp and convert. Want to share a reference or target launch?",
    whatsapp: "Hi FLEX LIFESTYLE, I'd like to build a website / online store.",
  },
  {
    id: "bot",
    label: "CRM / Bot",
    reply:
      "WhatsApp bots, AI call bots, and custom ledger CRMs (like BKD CRM) that save hours of manual follow-up every week.",
    whatsapp:
      "Hi FLEX LIFESTYLE, I want to talk about a CRM / WhatsApp or call bot.",
  },
  {
    id: "growth",
    label: "SEO & Growth",
    reply:
      "Technical SEO, Google Business profile, Instagram/social handling, and Meta/Google ads to keep leads coming in after launch.",
    whatsapp:
      "Hi FLEX LIFESTYLE, I'm interested in SEO, social, or digital marketing.",
  },
] as const;

export const QUICK_REPLIES = [
  { id: "more", label: "More detail" },
  { id: "funny", label: "Funny story" },
  { id: "brief", label: "Start a project" },
  { id: "next", label: "Next section \u2193" },
] as const;

export function getKeywordReply(
  rawQuery: string,
  currentSection: SectionId,
  nextStory: () => string
): { text: string; whatsappText?: string; isStory?: boolean } {
  const q = rawQuery.toLowerCase().trim();

  if (/joke|funny|story|incident|fail|bug|mess|laugh|another/.test(q)) {
    return { text: nextStory(), isStory: true };
  }
  if (/price|cost|budget|rate|charge|quote|how much|fee/.test(q)) {
    return {
      text: "Pricing depends on scope — a landing site is very different from a React Native app + CRM. Drop us two lines on WhatsApp and we'll give you a straightforward estimate.",
      whatsappText: `Hi FLEX LIFESTYLE, I'd like a rough estimate for: ${rawQuery}`,
    };
  }
  if (/time|timeline|long|week|day|fast|deadline|when/.test(q)) {
    return {
      text: "Focused sites move fast; full apps and custom CRMs take longer depending on integrations. Share your target date on WhatsApp and we'll be upfront about what fits.",
      whatsappText: `Hi FLEX LIFESTYLE, I have a timeline question: ${rawQuery}`,
    };
  }
  if (/app|mobile|android|ios|react native|expo|play store|zonofit|table/.test(q)) {
    return {
      text: "Mobile apps are our sweet spot — iOS & Android from one React Native / Expo codebase (like Table Secret and ZonoFit on Google Play).",
      whatsappText: `Hi FLEX LIFESTYLE, I want to talk about a mobile app: ${rawQuery}`,
    };
  }
  if (/bot|whatsapp|call bot|crm|automation|ai|agent/.test(q)) {
    return {
      text: "We build WhatsApp bots, AI call bots, and custom ledger CRMs (like BKD CRM) to automate follow-ups and sales tracking.",
      whatsappText: `Hi FLEX LIFESTYLE, I'm interested in automation / CRM: ${rawQuery}`,
    };
  }
  if (/web|site|next|store|ecommerce|seo|marketing|social|instagram|brand/.test(q)) {
    return {
      text: "Fast Next.js sites with booking, enquiry, or e-commerce flows — plus SEO, Instagram/social, Google & Meta ads, and branding.",
      whatsappText: `Hi FLEX LIFESTYLE, I'm looking for a website / growth help: ${rawQuery}`,
    };
  }
  if (/who|team|four|4|about|people|you guys/.test(q)) {
    return {
      text: "We're a tight team of four builders behind 29 public GitHub repos and a Top 10 hackathon finish. You talk directly with the people designing and coding your build.",
    };
  }
  if (/^(hi|hey|hello|yo|hola|sup)\b/.test(q)) {
    return {
      text: `Hey! We're currently at "${SECTION_GUIDES[currentSection].tag}". Want the details here, a funny studio incident, or help kicking off a project brief?`,
    };
  }
  if (/contact|talk|whatsapp|email|call|hire|project|start/.test(q)) {
    return {
      text: "Tap below to open WhatsApp directly with our team, or email jamanrao@gmail.com. No pressure, just a straight chat.",
      whatsappText: "Hi FLEX LIFESTYLE, I'd like to talk about a project.",
    };
  }

  return {
    text: "Great question for the humans on the team (I'm just the fast-talking guide). Send it straight to them on WhatsApp with one tap!",
    whatsappText: `Hi FLEX LIFESTYLE, ${rawQuery}`,
  };
}
