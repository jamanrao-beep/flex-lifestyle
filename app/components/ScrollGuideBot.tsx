"use client";

import Image from "next/image";
import type {
  CSSProperties,
  FormEvent,
  MutableRefObject,
  PointerEvent as ReactPointerEvent,
} from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildWhatsAppLink,
  FUN_OPENERS,
  FUNNY_INCIDENTS,
  getKeywordReply,
  MINI_POLLS,
  pickRandom,
  PROJECT_STARTERS,
  QUICK_REPLIES,
  SECTION_GUIDES,
  SECTION_ORDER,
  STORY_REACTIONS,
  type MiniPoll,
  type PollOption,
  type SectionId,
} from "../data/botGuide";

interface ChatMessage {
  id: number;
  sender: "bot" | "user";
  text: string;
  tag?: string;
  whatsappText?: string;
  isStory?: boolean;
  showStarters?: boolean;
  poll?: MiniPoll;
}

const DEFAULT_WHATSAPP_MSG =
  "Hi FLEX LIFESTYLE, I'd like to talk about a project.";

function BotAvatar({
  size,
  animated = false,
}: {
  size: number;
  animated?: boolean;
}) {
  return (
    <span
      className={`flexy-avatar${animated ? " is-alive" : ""}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Image
        src="/img/flexy-bot.png"
        alt=""
        fill
        sizes={`${size * 2}px`}
        className="flexy-avatar-img"
      />
    </span>
  );
}

function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;
  const pieces = [
    { x: -34, y: -46, r: -28, d: "0ms" },
    { x: -16, y: -58, r: 18, d: "30ms" },
    { x: 6, y: -62, r: -14, d: "15ms" },
    { x: 26, y: -52, r: 32, d: "45ms" },
    { x: -42, y: -26, r: 42, d: "25ms" },
    { x: 38, y: -30, r: -38, d: "35ms" },
  ];

  return (
    <span key={burstKey} className="flexy-burst" aria-hidden="true">
      {pieces.map((p, idx) => (
        <i
          key={idx}
          style={
            {
              "--bx": `${p.x}px`,
              "--by": `${p.y}px`,
              "--br": `${p.r}deg`,
              animationDelay: p.d,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

export function ScrollGuideBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [heroScattered, setHeroScattered] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [currentSection, setCurrentSection] = useState<SectionId>("top");
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [reactedStories, setReactedStories] = useState<Record<number, string>>(
    {}
  );
  const [answeredPolls, setAnsweredPolls] = useState<Record<number, string>>(
    {}
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      sender: "bot",
      tag: SECTION_GUIDES.top.tag,
      text: SECTION_GUIDES.top.bubble,
    },
  ]);

  const msgIdRef = useRef(2);
  const storyDeckRef = useRef<number[]>([]);
  const pollDeckRef = useRef<number[]>([]);
  const funDropDoneRef = useRef(false);
  const seenSectionsRef = useRef<Set<SectionId>>(new Set(["top"]));
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const activeSectionRef = useRef<SectionId>("top");
  const heroScatteredRef = useRef(false);
  const isOpenRef = useRef(false);
  const typingTimerRef = useRef<number | null>(null);
  const hopTimerRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const triggerHop = useCallback((withBurst = false) => {
    if (reducedMotionRef.current) return;
    setIsHopping(false);
    if (hopTimerRef.current !== null) window.clearTimeout(hopTimerRef.current);
    window.requestAnimationFrame(() => {
      setIsHopping(true);
      if (withBurst) setBurstKey((k) => k + 1);
      hopTimerRef.current = window.setTimeout(() => {
        setIsHopping(false);
        hopTimerRef.current = null;
      }, 620);
    });
  }, []);

  const drawFromDeck = useCallback(
    (deckRef: MutableRefObject<number[]>, size: number): number => {
      if (deckRef.current.length === 0) {
        const fresh = Array.from({ length: size }, (_, i) => i);
        for (let i = fresh.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = fresh[i];
          fresh[i] = fresh[j];
          fresh[j] = tmp;
        }
        deckRef.current = fresh;
      }
      return deckRef.current.pop() ?? 0;
    },
    []
  );

  const getNextStory = useCallback(() => {
    const idx = drawFromDeck(storyDeckRef, FUNNY_INCIDENTS.length);
    return FUNNY_INCIDENTS[idx];
  }, [drawFromDeck]);

  const getNextPoll = useCallback(() => {
    const idx = drawFromDeck(pollDeckRef, MINI_POLLS.length);
    return MINI_POLLS[idx];
  }, [drawFromDeck]);

  const appendMessage = useCallback((msg: Omit<ChatMessage, "id">) => {
    const id = msgIdRef.current++;
    setMessages((prev) => [...prev.slice(-28), { ...msg, id }]);
    return id;
  }, []);

  const replyWithBeat = useCallback(
    (msg: Omit<ChatMessage, "id">, celebrate = false) => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      if (reducedMotionRef.current) {
        appendMessage(msg);
        return;
      }
      setIsTyping(true);
      typingTimerRef.current = window.setTimeout(() => {
        setIsTyping(false);
        appendMessage(msg);
        triggerHop(celebrate);
        typingTimerRef.current = null;
      }, 340 + Math.floor(Math.random() * 140));
    },
    [appendMessage, triggerHop]
  );

  const goToNextSection = useCallback(() => {
    const idx = SECTION_ORDER.indexOf(activeSectionRef.current);
    const nextIdx = (idx + 1) % SECTION_ORDER.length;
    const targetId = SECTION_ORDER[nextIdx];
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotionRef.current ? "auto" : "smooth",
        block: "start",
      });
    }
    triggerHop(false);
  }, [triggerHop]);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const timer = window.setTimeout(
      () => {
        setReady(true);
        triggerHop(false);
      },
      reducedMotionRef.current ? 150 : 3400
    );

    return () => {
      window.clearTimeout(timer);
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      if (hopTimerRef.current !== null) {
        window.clearTimeout(hopTimerRef.current);
      }
    };
  }, [triggerHop]);

  // Subtle 3D tilt when cursor glides over launcher
  const onLauncherMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (reducedMotionRef.current) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    el.style.setProperty("--lx", `${(-ny * 18).toFixed(1)}deg`);
    el.style.setProperty("--ly", `${(nx * 20).toFixed(1)}deg`);
  };

  const onLauncherLeave = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.currentTarget.style.setProperty("--lx", "0deg");
    event.currentTarget.style.setProperty("--ly", "0deg");
  };

  // Scroll-aware section tracking
  useEffect(() => {
    let rafId = 0;

    const evaluateSection = () => {
      rafId = 0;

      // Track when hero particle text begins scattering on scroll (with subtle hysteresis)
      const heroEl = document.getElementById("top");
      const heroHeight = heroEl?.getBoundingClientRect().height || window.innerHeight;
      const scatterStart = Math.max(100, heroHeight * 0.14);
      const scatterReset = Math.max(60, heroHeight * 0.09);
      const nextScattered = heroScatteredRef.current
        ? window.scrollY >= scatterReset
        : window.scrollY >= scatterStart;

      if (nextScattered !== heroScatteredRef.current) {
        heroScatteredRef.current = nextScattered;
        setHeroScattered(nextScattered);
        if (nextScattered) triggerHop(false);
      }

      const anchor = window.innerHeight * 0.45;
      let detected: SectionId = "top";

      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchor && rect.bottom >= anchor) {
          detected = id;
          break;
        }
        if (rect.top <= anchor) {
          detected = id;
        }
      }

      if (detected !== activeSectionRef.current) {
        activeSectionRef.current = detected;
        setCurrentSection(detected);
        triggerHop(false);

        if (!seenSectionsRef.current.has(detected)) {
          seenSectionsRef.current.add(detected);
          const guide = SECTION_GUIDES[detected];
          appendMessage({
            sender: "bot",
            tag: guide.tag,
            text: guide.bubble,
            whatsappText:
              detected === "contact" ? DEFAULT_WHATSAPP_MSG : undefined,
            showStarters: detected === "contact",
          });
          if (!isOpenRef.current) {
            setUnreadCount((c) => Math.min(c + 1, 9));
          }
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(evaluateSection);
    };

    evaluateSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [appendMessage, triggerHop]);

  useEffect(() => {
    if (!isOpen) return;
    const body = scrollBodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const openPanel = () => {
    setIsOpen(true);
    setBubbleDismissed(false);
    setUnreadCount(0);
    triggerHop(true);

    // First time opening: drop one fresh random fun opener + random joke/poll!
    if (!funDropDoneRef.current) {
      funDropDoneRef.current = true;
      replyWithBeat(
        {
          sender: "bot",
          tag: "Random fun",
          text: `${pickRandom(FUN_OPENERS)} ${getNextStory()}`,
          isStory: true,
        },
        false
      );
    }
  };

  const handleQuickReply = (id: (typeof QUICK_REPLIES)[number]["id"]) => {
    const guide = SECTION_GUIDES[currentSection];

    if (id === "random") {
      appendMessage({ sender: "user", text: "Hit me with a random fun one" });
      replyWithBeat(
        {
          sender: "bot",
          tag: "Random fun",
          text: getNextStory(),
          isStory: true,
        },
        true
      );
      return;
    }

    if (id === "poll") {
      const poll = getNextPoll();
      appendMessage({ sender: "user", text: "Give me a quick poll" });
      replyWithBeat(
        {
          sender: "bot",
          tag: poll.tag,
          text: poll.question,
          poll,
        },
        false
      );
      return;
    }

    if (id === "more") {
      appendMessage({ sender: "user", text: "More detail on this" });
      replyWithBeat({
        sender: "bot",
        tag: guide.tag,
        text: guide.detail,
        whatsappText:
          currentSection === "contact" ? DEFAULT_WHATSAPP_MSG : undefined,
      });
      return;
    }

    if (id === "brief") {
      appendMessage({ sender: "user", text: "Start a project" });
      replyWithBeat({
        sender: "bot",
        tag: "Quick brief",
        text: "Pick what you're thinking about and I'll prep a quick WhatsApp message for our team of four:",
        showStarters: true,
      });
      return;
    }

    goToNextSection();
  };

  const handleStarterPick = (starter: (typeof PROJECT_STARTERS)[number]) => {
    appendMessage({ sender: "user", text: starter.label });
    replyWithBeat(
      {
        sender: "bot",
        tag: starter.label,
        text: starter.reply,
        whatsappText: starter.whatsapp,
      },
      true
    );
  };

  const handlePollPick = (msgId: number, option: PollOption) => {
    if (answeredPolls[msgId]) return;
    setAnsweredPolls((prev) => ({ ...prev, [msgId]: option.id }));
    appendMessage({ sender: "user", text: option.label });
    replyWithBeat(
      {
        sender: "bot",
        tag: "Flexy says",
        text: option.reply,
        whatsappText: option.whatsappText,
      },
      true
    );
  };

  const handleStoryReaction = (
    msgId: number,
    type: "haha" | "relatable" | "another"
  ) => {
    if (type === "another") {
      appendMessage({ sender: "user", text: "Another random one!" });
      replyWithBeat(
        {
          sender: "bot",
          tag: "Random fun",
          text: getNextStory(),
          isStory: true,
        },
        true
      );
      return;
    }

    setReactedStories((prev) => ({ ...prev, [msgId]: type }));
    replyWithBeat(
      {
        sender: "bot",
        tag: type === "haha" ? "W" : "Too real",
        text: pickRandom(STORY_REACTIONS[type]),
      },
      true
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue("");
    appendMessage({ sender: "user", text: trimmed });
    const reply = getKeywordReply(
      trimmed,
      currentSection,
      getNextStory,
      getNextPoll
    );
    replyWithBeat(
      {
        sender: "bot",
        tag: reply.tag ?? "Flexy",
        text: reply.text,
        whatsappText: reply.whatsappText,
        isStory: reply.isStory,
        poll: reply.poll,
      },
      Boolean(reply.isStory || reply.whatsappText)
    );
  };

  const activeGuide = SECTION_GUIDES[currentSection];
  const tourPercent = Math.round(
    (activeGuide.step / SECTION_ORDER.length) * 100
  );
  const showBubble = ready && !isOpen && !bubbleDismissed;

  return (
    <aside className="flexy-root" aria-label="FLEX LIFESTYLE scroll guide">
      {isOpen && (
        <div
          className="flexy-panel"
          role="dialog"
          aria-label="Chat with Flexy"
        >
          <div className="flexy-head">
            <div className="flexy-head-id">
              <BotAvatar size={42} animated={isTyping || isHopping} />
              <div>
                <div className="d flexy-name">Flexy</div>
                <div className="m flexy-sub">
                  Stop {activeGuide.step}/{SECTION_ORDER.length} ·{" "}
                  {activeGuide.label}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="flexy-close"
              aria-label="Minimize guide"
              onClick={() => setIsOpen(false)}
            >
              &minus;
            </button>
          </div>

          <div className="flexy-progress" aria-hidden="true">
            <span style={{ width: `${tourPercent}%` }} />
          </div>

          <div ref={scrollBodyRef} className="flexy-body" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flexy-msg flexy-msg--${msg.sender}`}
              >
                {msg.tag && <span className="m flexy-msg-tag">{msg.tag}</span>}
                <p>{msg.text}</p>

                {msg.poll && (
                  <div className="flexy-starters">
                    {msg.poll.options.map((opt) => {
                      const picked = answeredPolls[msg.id] === opt.id;
                      const locked = Boolean(answeredPolls[msg.id]);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={locked && !picked}
                          className={`flexy-starter-btn${
                            picked ? " is-picked" : ""
                          }`}
                          onClick={() => handlePollPick(msg.id, opt)}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {msg.showStarters && (
                  <div className="flexy-starters">
                    {PROJECT_STARTERS.map((starter) => (
                      <button
                        key={starter.id}
                        type="button"
                        className="flexy-starter-btn"
                        onClick={() => handleStarterPick(starter)}
                      >
                        {starter.label}
                      </button>
                    ))}
                  </div>
                )}

                {msg.isStory && (
                  <div className="flexy-reactions">
                    <button
                      type="button"
                      className={`flexy-react-btn${
                        reactedStories[msg.id] === "haha" ? " is-done" : ""
                      }`}
                      onClick={() => handleStoryReaction(msg.id, "haha")}
                    >
                      {reactedStories[msg.id] === "haha" ? "Laughed" : "Haha"}
                    </button>
                    <button
                      type="button"
                      className={`flexy-react-btn${
                        reactedStories[msg.id] === "relatable" ? " is-done" : ""
                      }`}
                      onClick={() => handleStoryReaction(msg.id, "relatable")}
                    >
                      {reactedStories[msg.id] === "relatable"
                        ? "Facts"
                        : "Too real"}
                    </button>
                    <button
                      type="button"
                      className="flexy-react-btn"
                      onClick={() => handleStoryReaction(msg.id, "another")}
                    >
                      Another &#8635;
                    </button>
                  </div>
                )}

                {msg.whatsappText && (
                  <a
                    href={buildWhatsAppLink(msg.whatsappText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flexy-wa-link"
                  >
                    Open WhatsApp <span aria-hidden="true">&rarr;</span>
                  </a>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flexy-msg flexy-msg--bot flexy-typing">
                <span className="m flexy-msg-tag">Flexy</span>
                <div className="flexy-bars" aria-label="Flexy is typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}
          </div>

          <div className="flexy-chips">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className="flexy-chip"
                onClick={() => handleQuickReply(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form className="flexy-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Say hi, ask cost, or type 'poll'..."
              aria-label="Ask Flexy a question"
              className="flexy-input"
            />
            <button type="submit" className="flexy-send" aria-label="Send">
              &rarr;
            </button>
          </form>
        </div>
      )}

      <div className="flexy-dock">
        {showBubble && !heroScattered && (
          <button
            type="button"
            className="flexy-hello"
            onClick={openPanel}
          >
            Hello, welcome
          </button>
        )}

        {showBubble && heroScattered && (
          <div key={currentSection} className="flexy-toast" aria-live="polite">
            <button
              type="button"
              className="flexy-toast-btn"
              onClick={openPanel}
            >
              <span className="m flexy-toast-tag">
                {activeGuide.tag} · {activeGuide.step}/{SECTION_ORDER.length}
              </span>
              <span className="flexy-toast-text">{activeGuide.bubble}</span>
            </button>
            <div className="flexy-toast-actions">
              <button type="button" onClick={openPanel}>
                Chat
              </button>
              <button
                type="button"
                onClick={() => {
                  openPanel();
                  handleQuickReply("random");
                }}
              >
                Random fun
              </button>
              <button type="button" onClick={goToNextSection}>
                Next &darr;
              </button>
            </div>
            <button
              type="button"
              className="flexy-toast-x"
              aria-label="Dismiss message"
              onClick={() => setBubbleDismissed(true)}
            >
              &times;
            </button>
          </div>
        )}

        <button
          ref={launcherRef}
          type="button"
          className={`flexy-launcher${isOpen ? " is-open" : ""}${
            isHopping ? " is-hopping" : ""
          }${currentSection === "contact" ? " is-cta" : ""}`}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Minimize Flexy guide" : "Open Flexy guide"}
          onPointerMove={onLauncherMove}
          onPointerLeave={onLauncherLeave}
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
            } else {
              openPanel();
            }
          }}
        >
          <ConfettiBurst burstKey={burstKey} />
          <BotAvatar size={58} animated={!isOpen} />
          {!isOpen && unreadCount > 0 && (
            <span className="flexy-badge" aria-label={`${unreadCount} new`}>
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
