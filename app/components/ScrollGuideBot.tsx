"use client";

import type { FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildWhatsAppLink,
  FUNNY_INCIDENTS,
  getKeywordReply,
  QUICK_REPLIES,
  SECTION_GUIDES,
  SECTION_ORDER,
  type SectionId,
} from "../data/botGuide";

interface ChatMessage {
  id: number;
  sender: "bot" | "user";
  text: string;
  tag?: string;
  whatsappText?: string;
}

const DEFAULT_WHATSAPP_MSG =
  "Hi FLEX LIFESTYLE, I'd like to talk about a project.";

function BotMascotIcon({
  pupilX = 0,
  pupilY = 0,
}: {
  pupilX?: number;
  pupilY?: number;
}) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="flexy-icon"
    >
      {/* Minimal editorial visor head — sharp geometry, no circular status dots */}
      <rect x="6" y="3" width="16" height="2" fill="#e2c48d" />
      <rect x="13" y="5" width="2" height="3" fill="#e2c48d" />
      <rect
        x="3"
        y="8"
        width="22"
        height="16"
        rx="4"
        fill="#111110"
        stroke="#e2c48d"
        strokeWidth="1.75"
      />
      <rect x="6.5" y="11.5" width="15" height="6.5" rx="2" fill="#1e1c18" />
      <g transform={`translate(${pupilX.toFixed(1)}, ${pupilY.toFixed(1)})`}>
        <rect
          x="9"
          y="13.2"
          width="3"
          height="3.2"
          rx="0.6"
          fill="#e2c48d"
          className="flexy-eye"
        />
        <rect
          x="16"
          y="13.2"
          width="3"
          height="3.2"
          rx="0.6"
          fill="#e2c48d"
          className="flexy-eye"
        />
      </g>
      <rect x="11" y="20.2" width="6" height="1.5" rx="0.75" fill="#e8e6df" />
    </svg>
  );
}

export function ScrollGuideBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [currentSection, setCurrentSection] = useState<SectionId>("top");
  const [inputValue, setInputValue] = useState("");
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      sender: "bot",
      tag: SECTION_GUIDES.top.tag,
      text: SECTION_GUIDES.top.bubble,
    },
  ]);

  const msgIdRef = useRef(2);
  const storyIndexRef = useRef(0);
  const seenSectionsRef = useRef<Set<SectionId>>(new Set(["top"]));
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const activeSectionRef = useRef<SectionId>("top");
  const reducedMotionRef = useRef(false);

  const appendMessage = useCallback(
    (msg: Omit<ChatMessage, "id">) => {
      const id = msgIdRef.current++;
      setMessages((prev) => [...prev.slice(-19), { ...msg, id }]);
    },
    []
  );

  const getNextStory = useCallback(() => {
    const story = FUNNY_INCIDENTS[storyIndexRef.current % FUNNY_INCIDENTS.length];
    storyIndexRef.current += 1;
    return story;
  }, []);

  // Delay initial bubble peek slightly so the welcome curtain lifts first
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const timer = window.setTimeout(
      () => setReady(true),
      reducedMotionRef.current ? 150 : 3400
    );
    return () => window.clearTimeout(timer);
  }, []);

  // Subtle eye tracking toward cursor (skipped for reduced motion)
  useEffect(() => {
    if (reducedMotionRef.current) return;
    const handleMove = (event: PointerEvent) => {
      const nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      setPupilOffset({
        x: Math.max(-1.2, Math.min(1.2, nx * 1.2)),
        y: Math.max(-1.0, Math.min(1.0, ny * 1.0)),
      });
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  // Scroll-aware section guide detection
  useEffect(() => {
    let rafId = 0;

    const evaluateSection = () => {
      rafId = 0;
      const anchor = window.innerHeight * 0.46;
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

        if (!seenSectionsRef.current.has(detected)) {
          seenSectionsRef.current.add(detected);
          const guide = SECTION_GUIDES[detected];
          appendMessage({
            sender: "bot",
            tag: guide.tag,
            text: guide.bubble,
            whatsappText:
              detected === "contact" ? DEFAULT_WHATSAPP_MSG : undefined,
          });
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateSection);
      }
    };

    evaluateSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [appendMessage]);

  // Keep chat scrolled to newest message when open
  useEffect(() => {
    if (!isOpen) return;
    const body = scrollBodyRef.current;
    if (body) {
      body.scrollTop = body.scrollHeight;
    }
  }, [messages, isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const handleQuickReply = (id: (typeof QUICK_REPLIES)[number]["id"]) => {
    const guide = SECTION_GUIDES[currentSection];

    if (id === "more") {
      appendMessage({ sender: "user", text: "Tell me more about this" });
      appendMessage({
        sender: "bot",
        tag: guide.tag,
        text: guide.detail,
        whatsappText:
          currentSection === "contact" ? DEFAULT_WHATSAPP_MSG : undefined,
      });
      return;
    }

    if (id === "funny") {
      appendMessage({ sender: "user", text: "Tell me a funny incident" });
      appendMessage({
        sender: "bot",
        tag: `Story #${((storyIndexRef.current) % FUNNY_INCIDENTS.length) + 1}`,
        text: getNextStory(),
      });
      return;
    }

    if (id === "build") {
      appendMessage({ sender: "user", text: "What do you build?" });
      appendMessage({
        sender: "bot",
        tag: "Full stack",
        text: "Websites, React Native mobile apps, custom CRMs, Node/Postgres backends, WhatsApp & AI call bots — plus SEO, social, ads, and branding.",
        whatsappText: "Hi FLEX LIFESTYLE, I'd like to discuss building a project.",
      });
      return;
    }

    appendMessage({ sender: "user", text: "I want to chat with the team" });
    appendMessage({
      sender: "bot",
      tag: "Direct line",
      text: "Say less — tap below to message the four of us directly on WhatsApp (or email jamanrao@gmail.com).",
      whatsappText: DEFAULT_WHATSAPP_MSG,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue("");
    appendMessage({ sender: "user", text: trimmed });
    const reply = getKeywordReply(trimmed, currentSection, getNextStory);
    appendMessage({
      sender: "bot",
      tag: "Flexy",
      text: reply.text,
      whatsappText: reply.whatsappText,
    });
  };

  const activeGuide = SECTION_GUIDES[currentSection];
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
              <BotMascotIcon pupilX={pupilOffset.x} pupilY={pupilOffset.y} />
              <div>
                <div className="d flexy-name">Flexy</div>
                <div className="m flexy-sub">Scroll guide · {activeGuide.tag}</div>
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

          <div ref={scrollBodyRef} className="flexy-body" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flexy-msg flexy-msg--${msg.sender}`}
              >
                {msg.tag && <span className="m flexy-msg-tag">{msg.tag}</span>}
                <p>{msg.text}</p>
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
              placeholder="Ask about apps, cost, stories..."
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
        {showBubble && (
          <div className="flexy-toast" aria-live="polite">
            <button
              type="button"
              className="flexy-toast-btn"
              onClick={() => setIsOpen(true)}
            >
              <span className="m flexy-toast-tag">{activeGuide.tag}</span>
              <span className="flexy-toast-text">{activeGuide.bubble}</span>
            </button>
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
          type="button"
          className={`flexy-launcher${isOpen ? " is-open" : ""}${
            currentSection === "contact" ? " is-cta" : ""
          }`}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Minimize Flexy guide" : "Open Flexy guide"}
          onClick={() => {
            setIsOpen((prev) => !prev);
            setBubbleDismissed(false);
          }}
        >
          <BotMascotIcon pupilX={pupilOffset.x} pupilY={pupilOffset.y} />
        </button>
      </div>
    </aside>
  );
}
