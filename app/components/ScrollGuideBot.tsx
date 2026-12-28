"use client";

import Image from "next/image";
import type { FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildWhatsAppLink,
  FUNNY_INCIDENTS,
  getKeywordReply,
  PROJECT_STARTERS,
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
  isStory?: boolean;
  showStarters?: boolean;
}

const DEFAULT_WHATSAPP_MSG =
  "Hi FLEX LIFESTYLE, I'd like to talk about a project.";

function BotAvatar({ size }: { size: number }) {
  return (
    <span
      className="flexy-avatar"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Image
        src="/img/flexy-bot.jpg"
        alt=""
        fill
        sizes={`${size * 2}px`}
        className="flexy-avatar-img"
      />
    </span>
  );
}

export function ScrollGuideBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [currentSection, setCurrentSection] = useState<SectionId>("top");
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [reactedStoryIds, setReactedStoryIds] = useState<number[]>([]);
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
  const isOpenRef = useRef(false);
  const typingTimerRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const appendMessage = useCallback((msg: Omit<ChatMessage, "id">) => {
    const id = msgIdRef.current++;
    setMessages((prev) => [...prev.slice(-24), { ...msg, id }]);
    return id;
  }, []);

  const replyWithBeat = useCallback(
    (msg: Omit<ChatMessage, "id">) => {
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
        typingTimerRef.current = null;
      }, 360);
    },
    [appendMessage]
  );

  const getNextStory = useCallback(() => {
    const story = FUNNY_INCIDENTS[storyIndexRef.current % FUNNY_INCIDENTS.length];
    storyIndexRef.current += 1;
    return story;
  }, []);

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
  }, []);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const timer = window.setTimeout(
      () => setReady(true),
      reducedMotionRef.current ? 150 : 3400
    );
    return () => {
      window.clearTimeout(timer);
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  // Scroll-aware section tracking
  useEffect(() => {
    let rafId = 0;

    const evaluateSection = () => {
      rafId = 0;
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
  }, [appendMessage]);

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
  };

  const handleQuickReply = (id: (typeof QUICK_REPLIES)[number]["id"]) => {
    const guide = SECTION_GUIDES[currentSection];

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

    if (id === "funny") {
      appendMessage({ sender: "user", text: "Tell me a funny story" });
      const storyNum = (storyIndexRef.current % FUNNY_INCIDENTS.length) + 1;
      replyWithBeat({
        sender: "bot",
        tag: `Story #${storyNum}`,
        text: getNextStory(),
        isStory: true,
      });
      return;
    }

    if (id === "brief") {
      appendMessage({ sender: "user", text: "I want to start a project" });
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
    replyWithBeat({
      sender: "bot",
      tag: starter.label,
      text: starter.reply,
      whatsappText: starter.whatsapp,
    });
  };

  const handleStoryReaction = (msgId: number, type: "haha" | "another") => {
    if (type === "haha") {
      setReactedStoryIds((prev) =>
        prev.includes(msgId) ? prev : [...prev, msgId]
      );
      replyWithBeat({
        sender: "bot",
        tag: "True story",
        text: "Real builders make real mistakes — we just laugh fast and fix faster. Want to hear another one or see how we work?",
      });
      return;
    }
    const storyNum = (storyIndexRef.current % FUNNY_INCIDENTS.length) + 1;
    replyWithBeat({
      sender: "bot",
      tag: `Story #${storyNum}`,
      text: getNextStory(),
      isStory: true,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue("");
    appendMessage({ sender: "user", text: trimmed });
    const reply = getKeywordReply(trimmed, currentSection, getNextStory);
    replyWithBeat({
      sender: "bot",
      tag: "Flexy",
      text: reply.text,
      whatsappText: reply.whatsappText,
      isStory: reply.isStory,
    });
  };

  const activeGuide = SECTION_GUIDES[currentSection];
  const tourPercent = Math.round((activeGuide.step / SECTION_ORDER.length) * 100);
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
              <BotAvatar size={40} />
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
                        reactedStoryIds.includes(msg.id) ? " is-done" : ""
                      }`}
                      onClick={() => handleStoryReaction(msg.id, "haha")}
                    >
                      {reactedStoryIds.includes(msg.id) ? "Noted!" : "Haha"}
                    </button>
                    <button
                      type="button"
                      className="flexy-react-btn"
                      onClick={() => handleStoryReaction(msg.id, "another")}
                    >
                      Another one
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
          type="button"
          className={`flexy-launcher${isOpen ? " is-open" : ""}${
            currentSection === "contact" ? " is-cta" : ""
          }`}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Minimize Flexy guide" : "Open Flexy guide"}
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
            } else {
              openPanel();
            }
          }}
        >
          <BotAvatar size={56} />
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
