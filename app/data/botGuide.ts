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

export interface PollOption {
  id: string;
  label: string;
  reply: string;
  whatsappText?: string;
}

export interface MiniPoll {
  id: string;
  tag: string;
  question: string;
  options: PollOption[];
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
      "7 live sites floating in space — toggle between Orbit, Stage, and Index views!",
    detail:
      "Drift through the 3D Orbit space section, throw any site onto the big Stage spotlight, or switch to Index to scan all 7 fast — jewellery, pharma, real estate, hotel, AI tool, and a live CRM.",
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
  "Once we zipped up 'final_final_v3_REAL', celebrated for ten seconds, opened it one more time — and spotted a giant typo in our own headline. Humbling.",
  "Peak debugging energy: four builders staring dead-silent at a broken endpoint for 12 minutes until someone whispered, 'Wait... did we start the backend server?'",
  "Tested dark mode outdoors at 100% brightness and momentarily forgot why we couldn't see anything except our own confused reflections.",
  "Our legendary '5-minute quick sync' turned into a 45-minute heated ranking of the best chai stalls near the desk. Zero bugs fixed, massive morale boost.",
  "Somewhere in an old branch there is a variable named temp2 that was created 'just for two minutes' and bravely survived three full releases.",
  "The four most dangerous words before shipping anything: 'Just one tiny tweak.' We say it anyway. Every single time.",
];

export const FUN_OPENERS: string[] = [
  "Fun warm-up: I'm 40% scroll guide, 60% studio gossip. Ask me for a random fun one anytime!",
  "Bonus perk of scrolling with me: I drop one random behind-the-scenes laugh whenever you want.",
  "Pro tip: hit 'Random fun' below — I keep a deck of our funniest dev moments and tiny polls.",
  "Between us, the humans wrote the code; I'm just here to crack jokes and point at the good stuff.",
];

export const MINI_POLLS: MiniPoll[] = [
  {
    id: "theme",
    tag: "Quick poll",
    question: "Be honest — Dark mode or Light mode while you browse?",
    options: [
      {
        id: "dark",
        label: "Dark mode",
        reply:
          "Respect. Our hero particle canvas and obsidian showcase were basically built for you.",
      },
      {
        id: "light",
        label: "Light mode",
        reply:
          "A brave soul! That's why our Capabilities path and Selected Work sit on warm cream paper.",
      },
      {
        id: "both",
        label: "Both!",
        reply:
          "Exactly why this site flips from obsidian black to cream paper and back again. Great taste.",
      },
    ],
  },
  {
    id: "tabs",
    tag: "Quick poll",
    question: "How many browser tabs are open on your device right now?",
    options: [
      {
        id: "low",
        label: "Under 10",
        reply:
          "Teach us your discipline. Between us, we don't know what a clean tab bar looks like anymore.",
      },
      {
        id: "mid",
        label: "10 to 30",
        reply:
          "Healthy builder energy. Every single one of those tabs is definitely 'important for later'.",
      },
      {
        id: "high",
        label: "Don't ask",
        reply:
          "Safe space! At least our site is one of the fun ones sitting in that horizontal sea of favicons.",
      },
    ],
  },
  {
    id: "fuel",
    tag: "Quick poll",
    question: "What fuels your best late-night ideas?",
    options: [
      {
        id: "chai",
        label: "Chai",
        reply:
          "Immediate green flag. Half our commits were powered by masala chai and stubborn optimism.",
      },
      {
        id: "coffee",
        label: "Coffee",
        reply:
          "Strong choice. Two cups in and suddenly every UI tweak feels like a masterpiece.",
      },
      {
        id: "panic",
        label: "Pure panic",
        reply:
          "Honestly? Respect the honesty. Nothing sharpens CSS like a deadline at 11:55 PM.",
      },
    ],
  },
  {
    id: "goal",
    tag: "Quick poll",
    question: "What brought you by FLEX LIFESTYLE today?",
    options: [
      {
        id: "app",
        label: "Need an app",
        reply:
          "Say less! We ship iOS & Android from one React Native / Expo codebase. Want to drop us two lines on WhatsApp?",
        whatsappText: "Hi FLEX LIFESTYLE, I'm exploring a mobile app build.",
      },
      {
        id: "site",
        label: "Need a site",
        reply:
          "Awesome — fast Next.js sites with booking, store, or enquiry flows. Tap below whenever you're ready to chat.",
        whatsappText: "Hi FLEX LIFESTYLE, I'd like to talk about a website.",
      },
      {
        id: "explore",
        label: "Just exploring",
        reply:
          "Best kind of visitor! Hit 'Random fun' if you want a laugh while scrolling through the builds.",
      },
    ],
  },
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
  { id: "random", label: "Random fun" },
  { id: "poll", label: "Quick poll" },
  { id: "more", label: "More detail" },
  { id: "brief", label: "Start a project" },
  { id: "next", label: "Next \u2193" },
] as const;

export function pickRandom<T>(list: readonly T[], exclude?: T): T {
  if (list.length <= 1) return list[0];
  const candidates = exclude ? list.filter((item) => item !== exclude) : list;
  const pool = candidates.length > 0 ? candidates : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const STORY_REACTIONS = {
  haha: [
    "Glad you laughed! Real builders make weird mistakes — we just fix them fast and keep the receipts.",
    "Haha, yeah — if we ever wrote a book of staging bugs, chapter one would just be 'Why is it only broken on Friday?'",
    "Noted! Adding you to the unofficial fan club of our questionable late-night commits.",
  ],
  relatable: [
    "RIGHT?! Every dev team swears it won't happen again... until the very next sprint.",
    "Feels good knowing it's not just our four laptops haunted by tiny typos.",
    "One day we'll fix a bug on the first try. Today is probably not that day, though.",
  ],
} as const;

export interface KeywordReply {
  text: string;
  tag?: string;
  whatsappText?: string;
  isStory?: boolean;
  poll?: MiniPoll;
}

export function getKeywordReply(
  rawQuery: string,
  currentSection: SectionId,
  nextStory: () => string,
  nextPoll: () => MiniPoll
): KeywordReply {
  const q = rawQuery.toLowerCase().trim();

  if (/poll|quiz|game|bored|play/.test(q)) {
    const poll = nextPoll();
    return { tag: poll.tag, text: poll.question, poll };
  }
  if (/joke|funny|story|incident|fail|bug|mess|laugh|another|random|fun/.test(q)) {
    return { tag: "Studio moment", text: nextStory(), isStory: true };
  }
  if (/price|cost|budget|rate|charge|quote|how much|fee/.test(q)) {
    return {
      tag: "Pricing",
      text: pickRandom([
        "Pricing depends on scope — a clean landing site is very different from a React Native app + CRM. Drop two lines on WhatsApp for a straight estimate.",
        "No fake menu prices here! Tell us roughly what you're building on WhatsApp and we'll reply with an honest range.",
      ]),
      whatsappText: `Hi FLEX LIFESTYLE, I'd like a rough estimate for: ${rawQuery}`,
    };
  }
  if (/time|timeline|long|week|day|fast|deadline|when/.test(q)) {
    return {
      tag: "Timeline",
      text: pickRandom([
        "Focused sites move fast; full apps and custom CRMs depend on integrations. Share your target date on WhatsApp and we'll be upfront about what fits.",
        "We're a team of four, so feedback loops stay super short. Message us your timeline and we'll map a realistic plan.",
      ]),
      whatsappText: `Hi FLEX LIFESTYLE, I have a timeline question: ${rawQuery}`,
    };
  }
  if (/app|mobile|android|ios|react native|expo|play store|zonofit|table/.test(q)) {
    return {
      tag: "Mobile apps",
      text: "Mobile apps are our sweet spot — iOS & Android from one React Native / Expo codebase (like Table Secret and ZonoFit on Google Play).",
      whatsappText: `Hi FLEX LIFESTYLE, I want to talk about a mobile app: ${rawQuery}`,
    };
  }
  if (/bot|whatsapp|call bot|crm|automation|ai|agent/.test(q)) {
    return {
      tag: "Automation",
      text: "We build WhatsApp bots, AI call bots, and custom ledger CRMs (like BKD CRM) to cut out manual follow-ups and messy spreadsheets.",
      whatsappText: `Hi FLEX LIFESTYLE, I'm interested in automation / CRM: ${rawQuery}`,
    };
  }
  if (/web|site|next|store|ecommerce|seo|marketing|social|instagram|brand/.test(q)) {
    return {
      tag: "Web & growth",
      text: "Fast Next.js sites with booking, enquiry, or e-commerce flows — plus SEO, Instagram/social, Google & Meta ads, and branding.",
      whatsappText: `Hi FLEX LIFESTYLE, I'm looking for a website / growth help: ${rawQuery}`,
    };
  }
  if (/who|team|four|4|about|people|you guys/.test(q)) {
    return {
      tag: "The team",
      text: "Four builders behind 29 public GitHub repos and a Top 10 hackathon finish. You talk directly with the people designing and coding your build.",
    };
  }
  if (/^(hi|hey|hello|yo|hola|sup|hii+)\b/.test(q)) {
    return {
      tag: "Hey there",
      text: pickRandom([
        `Hey! We're currently at "${SECTION_GUIDES[currentSection].tag}". Want the scoop here, a random funny story, or a quick poll?`,
        "Yo! Welcome in — ask me anything, hit 'Random fun' for a studio laugh, or let's prep a project brief.",
        `Hey! Good to see you at ${SECTION_GUIDES[currentSection].label}. I've got studio stories, quick polls, and a direct line to the team!`,
      ]),
    };
  }
  if (/thanks|thank you|cool|nice|awesome|great|love/.test(q)) {
    return {
      tag: "Flexy",
      text: pickRandom([
        "You're awesome! Wait till you hit the Showcase — or poke 'Random fun' before you go.",
        "Appreciate you! Whenever you're ready to build something cool, the humans are one WhatsApp tap away.",
      ]),
    };
  }
  if (/contact|talk|whatsapp|email|call|hire|project|start/.test(q)) {
    return {
      tag: "Direct line",
      text: "Tap below to open WhatsApp directly with our team, or email jamanrao@gmail.com. No pressure, just a straight chat.",
      whatsappText: "Hi FLEX LIFESTYLE, I'd like to talk about a project.",
    };
  }

  return {
    tag: "Flexy",
    text: pickRandom([
      "Ooh, good one — let me hand that straight to the humans on the team! One tap sends it to WhatsApp.",
      "I'm only 12% smart enough for that one — send it to our team of four on WhatsApp and they'll sort you out!",
    ]),
    whatsappText: `Hi FLEX LIFESTYLE, ${rawQuery}`,
  };
}
