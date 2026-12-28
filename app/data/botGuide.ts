export type SectionId =
  | "top"
  | "capabilities"
  | "work"
  | "more"
  | "stats"
  | "contact";

export interface SectionGuide {
  id: SectionId;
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
    tag: "001 · Welcome",
    bubble:
      "Hey — move your mouse over the title, then scroll down. I'll give you the honest tour.",
    detail:
      "We're FLEX LIFESTYLE — a small team of four building mobile apps, websites, CRMs, and automation. No account managers or agency maze; you talk directly to the people building your product.",
  },
  capabilities: {
    id: "capabilities",
    tag: "002 · Capabilities",
    bubble:
      "Here's everything we build. Click any stop on the path to trace it.",
    detail:
      "End-to-end work from one small crew: React Native apps, Next.js sites, APIs/payments, WhatsApp & call bots, plus SEO, social, ads, and branding. Less handoff chaos, faster shipping.",
  },
  work: {
    id: "work",
    tag: "003 · Selected work",
    bubble:
      "Two main apps here: Table Secret and ZonoFit (live on Google Play). Want a funny staging incident?",
    detail:
      "Table Secret handles QR menus and restaurant ordering in React Native. ZonoFit turns money into credits so gym-goers can walk into any partner gym. We care deeply about the flows people actually repeat every week.",
  },
  more: {
    id: "more",
    tag: "004 · Also built",
    bubble:
      "Seven live sites drifting by — jewellery, pharma, real estate, hotels, AI, and a full CRM.",
    detail:
      "Hover any browser card to pause your gaze or click straight into the live site. Projects span a US jewellery store, a pharma portfolio, a Uttarakhand real estate site + custom ledger CRM, a hotel booking site, and an AI manuscript exporter.",
  },
  stats: {
    id: "stats",
    tag: "Studio snapshot",
    bubble:
      "4 builders, 29 public GitHub repos, Top 10 hackathon finish. Coffee budget: classified.",
    detail:
      "Staying a team of four is intentional. Decisions happen in minutes instead of calendar invites, code stays clean, and you get straight answers whenever you message us.",
  },
  contact: {
    id: "contact",
    tag: "005 · Start a project",
    bubble:
      "You made it to the end! Got an idea or a messy workflow? Tap below to message us.",
    detail:
      "No long proposal forms required. Tell us roughly what you want to build (even a rough voice note or two lines) on WhatsApp, and we'll reply straight from the team.",
  },
};

export const FUNNY_INCIDENTS: string[] = [
  "True studio moment: once we spent 35 serious minutes 'debugging' a WhatsApp bot that stopped replying — until someone noticed the test phone was sitting on Airplane Mode. We laughed. Eventually.",
  "Staging confession: while testing Table Secret's QR ordering late at night, we accidentally fired 14 virtual plates of paneer tikka to Table 1. Very glad that wasn't hooked up to a real kitchen printer.",
  "Hardest engineering problem of the year wasn't PostgreSQL or WebSockets. It was a 22-minute debate over 8px vs 10px button border-radius. We compromised and picked 999px.",
  "Classic team-of-four incident: someone pushed a 'tiny 1-line CSS cleanup' and launched the navbar cleanly off the left side of every laptop screen for about 90 unforgettable seconds.",
];

export const QUICK_REPLIES = [
  { id: "more", label: "Tell me more" },
  { id: "funny", label: "Funny story" },
  { id: "build", label: "What do you build?" },
  { id: "chat", label: "Chat with us" },
] as const;

export function getKeywordReply(
  rawQuery: string,
  currentSection: SectionId,
  nextStory: () => string
): { text: string; whatsappText?: string } {
  const q = rawQuery.toLowerCase().trim();

  if (/joke|funny|story|incident|fail|bug|mess/.test(q)) {
    return { text: nextStory() };
  }
  if (/price|cost|budget|rate|charge|quote|how much|fee/.test(q)) {
    return {
      text: "Pricing depends on scope — a landing site is very different from a React Native app + CRM. Drop us two lines about your idea on WhatsApp and we'll give you a straightforward estimate.",
      whatsappText: `Hi FLEX LIFESTYLE, I'd like a rough estimate for: ${rawQuery}`,
    };
  }
  if (/time|timeline|long|week|day|fast|deadline|when/.test(q)) {
    return {
      text: "Small websites move quickly; full apps and custom CRMs take longer depending on integrations. Tell us your target date on WhatsApp and we'll be honest about what fits.",
      whatsappText: `Hi FLEX LIFESTYLE, I have a timeline question: ${rawQuery}`,
    };
  }
  if (/app|mobile|android|ios|react native|expo|play store|zonofit|table/.test(q)) {
    return {
      text: "Mobile apps are our sweet spot — we ship iOS & Android from one React Native / Expo codebase (like Table Secret and ZonoFit on Google Play). Want to share what your app needs to do?",
      whatsappText: `Hi FLEX LIFESTYLE, I want to talk about a mobile app: ${rawQuery}`,
    };
  }
  if (/bot|whatsapp|call bot|crm|automation|ai|agent/.test(q)) {
    return {
      text: "We build WhatsApp bots, AI call bots, and custom ledger CRMs (like BKD CRM) that cut out manual follow-ups. Tell us what workflow is eating your day.",
      whatsappText: `Hi FLEX LIFESTYLE, I'm interested in automation / CRM: ${rawQuery}`,
    };
  }
  if (/web|site|next|store|ecommerce|seo|marketing|social|instagram|brand/.test(q)) {
    return {
      text: "We design and build fast Next.js sites with booking, enquiry, or e-commerce flows — plus SEO, Instagram/social, Google & Meta ads, and branding if you need the growth side too.",
      whatsappText: `Hi FLEX LIFESTYLE, I'm looking for a website / marketing help: ${rawQuery}`,
    };
  }
  if (/who|team|four|4|about|people|you guys/.test(q)) {
    return {
      text: "We're a tight team of four builders behind 29 public GitHub repos and a Top 10 hackathon finish. You talk directly with the people designing and coding your project.",
    };
  }
  if (/^(hi|hey|hello|yo|hola|sup)\b/.test(q)) {
    return {
      text: `Hey! Right now we're on "${SECTION_GUIDES[currentSection].tag}". Want the details on this section, a funny studio incident, or should I open a WhatsApp chat with the team?`,
    };
  }
  if (/contact|talk|whatsapp|email|call|hire|project|start/.test(q)) {
    return {
      text: "Easy — tap below to open WhatsApp with your message ready, or email jamanrao@gmail.com. No pressure, just a quick chat.",
      whatsappText: "Hi FLEX LIFESTYLE, I'd like to talk about a project.",
    };
  }

  return {
    text: "Ooh, that's a great question for the actual humans on our team (I'm just the tiny scroll guide). Send it straight to them on WhatsApp and they'll get back to you!",
    whatsappText: `Hi FLEX LIFESTYLE, ${rawQuery}`,
  };
}
