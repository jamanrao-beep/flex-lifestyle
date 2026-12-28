"use client";

import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { WHATSAPP_URL } from "../data/portfolio";

type MenuCategory = "Starters" | "Mains" | "Drinks";

interface MenuItem {
  id: string;
  name: string;
  note: string;
  price: number;
  tag: string;
}

const TABLE_SECRET_MENU: Record<MenuCategory, MenuItem[]> = {
  Starters: [
    {
      id: "paneer-tikka",
      name: "Smoked Paneer Tikka",
      note: "Mint chutney, pickled onion",
      price: 290,
      tag: "VEG",
    },
    {
      id: "crispy-corn",
      name: "Chilli Lime Corn",
      note: "Roasted garlic, spring onion",
      price: 220,
      tag: "TOP",
    },
    {
      id: "mushroom-bao",
      name: "Truffle Mushroom Bao",
      note: "Steamed bun, sesame glaze",
      price: 260,
      tag: "VEG",
    },
  ],
  Mains: [
    {
      id: "dal-makhani",
      name: "Slow Dal Makhani",
      note: "24-hr simmer, butter naan",
      price: 380,
      tag: "CHEF",
    },
    {
      id: "butter-paneer",
      name: "Charred Butter Paneer",
      note: "Velvet tomato gravy, kasuri",
      price: 360,
      tag: "VEG",
    },
    {
      id: "truffle-ramen",
      name: "Roasted Garlic Noodles",
      note: "Wok tossed, crisp bok choy",
      price: 340,
      tag: "VEG",
    },
  ],
  Drinks: [
    {
      id: "cold-brew",
      name: "Orange Cold Brew",
      note: "House roast, citrus peel",
      price: 190,
      tag: "ICED",
    },
    {
      id: "jamun-fizz",
      name: "Spiced Jamun Cooler",
      note: "Black salt, sparkling lime",
      price: 170,
      tag: "FRESH",
    },
    {
      id: "masala-chai",
      name: "Cardamom Kulhad Chai",
      note: "Fresh ginger, whole spices",
      price: 110,
      tag: "HOT",
    },
  ],
};

const ALL_MENU_ITEMS: MenuItem[] = [
  ...TABLE_SECRET_MENU.Starters,
  ...TABLE_SECRET_MENU.Mains,
  ...TABLE_SECRET_MENU.Drinks,
];

interface ZonoSlide {
  index: string;
  label: string;
  title: string;
  src: string;
  alt: string;
}

const ZONO_APP_SLIDES: ZonoSlide[] = [
  {
    index: "01",
    label: "Pay per visit",
    title: "Pay per visit, not per month.",
    src: "/img/zonofit/01-pay-per-visit.jpg",
    alt: "ZonoFit app home screen showing 6 of 10 visits completed and available credits",
  },
  {
    index: "02",
    label: "Primary gym",
    title: "Your gym. Your price.",
    src: "/img/zonofit/02-your-gym.jpg",
    alt: "ZonoFit primary gym selector with monthly pricing upfront",
  },
  {
    index: "03",
    label: "Book slot",
    title: "Book your slot in seconds.",
    src: "/img/zonofit/03-book-slot.jpg",
    alt: "ZonoFit visit booking sheet picking a date and evening time slot",
  },
  {
    index: "04",
    label: "Check-in pass",
    title: "Show your pass. Start training.",
    src: "/img/zonofit/04-check-in.jpg",
    alt: "ZonoFit booking confirmation pass with check-in number 142 and desk code",
  },
  {
    index: "05",
    label: "Journey",
    title: "Build the habit, month by month.",
    src: "/img/zonofit/05-journey.jpg",
    alt: "ZonoFit 12-month journey tracker showing progress milestones",
  },
  {
    index: "06",
    label: "Credits",
    title: "Unused value becomes credits.",
    src: "/img/zonofit/06-credits.jpg",
    alt: "ZonoFit credits wallet showing 120 credits and instant top-up",
  },
  {
    index: "07",
    label: "Gym details",
    title: "Know your gym before you go.",
    src: "/img/zonofit/07-gym-details.jpg",
    alt: "ZonoFit gym details view showing equipment, facilities, crowd level, and timings",
  },
];

function applyTilt(event: ReactPointerEvent<HTMLDivElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const nx = (event.clientX - rect.left) / rect.width;
  const ny = (event.clientY - rect.top) / rect.height;
  el.style.setProperty("--rx", `${((0.5 - ny) * 7).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${((nx - 0.5) * 9).toFixed(2)}deg`);
  el.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
  el.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);
}

function resetTilt(event: ReactPointerEvent<HTMLDivElement>) {
  const el = event.currentTarget;
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
}

function TableSecretStage() {
  const [category, setCategory] = useState<MenuCategory>("Starters");
  const [cart, setCart] = useState<Record<string, number>>({
    "paneer-tikka": 1,
  });
  const [sent, setSent] = useState(false);

  const items = TABLE_SECRET_MENU[category];
  const totalCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const totalPrice = ALL_MENU_ITEMS.reduce(
    (sum, item) => sum + item.price * (cart[item.id] ?? 0),
    0
  );

  const updateQty = (id: string, delta: number) => {
    setSent(false);
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  return (
    <div
      className="stage stage--ts"
      onPointerMove={applyTilt}
      onPointerLeave={resetTilt}
    >
      <div className="stage-glare" aria-hidden="true" />
      <div className="stage-tilt ts-layout">
        <div
          className="ts-phone"
          aria-label="Interactive Table Secret menu preview"
        >
          <div className="ts-notch" aria-hidden="true" />
          <div className="ts-phone-head">
            <div>
              <span className="m ts-phone-kicker">Table 04 · QR Menu</span>
              <div className="d ts-phone-brand">Table Secret</div>
            </div>
            <span className="ts-bag">
              {totalCount} {totalCount === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="ts-tabs" role="tablist" aria-label="Menu categories">
            {(["Starters", "Mains", "Drinks"] as MenuCategory[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={category === tab}
                className={`ts-tab${category === tab ? " is-active" : ""}`}
                onClick={() => setCategory(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="ts-menu-list">
            {items.map((item) => {
              const qty = cart[item.id] ?? 0;
              return (
                <div key={item.id} className="ts-item">
                  <div className="ts-item-info">
                    <div className="ts-item-name">
                      <span>{item.name}</span>
                      <span className="ts-tag">{item.tag}</span>
                    </div>
                    <span className="ts-item-note">{item.note}</span>
                    <span className="ts-item-price">&#8377;{item.price}</span>
                  </div>
                  <div className="ts-qty">
                    {qty > 0 ? (
                      <>
                        <button
                          type="button"
                          aria-label={`Remove one ${item.name}`}
                          onClick={() => updateQty(item.id, -1)}
                        >
                          &minus;
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          aria-label={`Add one more ${item.name}`}
                          onClick={() => updateQty(item.id, 1)}
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="ts-add"
                        onClick={() => updateQty(item.id, 1)}
                      >
                        + Add
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ts-ticket">
          <div className="ts-ticket-head">
            <span className="m">Live order</span>
            <span className="m">T-04</span>
          </div>
          <div className="ts-ticket-body">
            {totalCount === 0 ? (
              <p className="ts-ticket-empty">
                Tap + Add on a dish to test ordering.
              </p>
            ) : (
              ALL_MENU_ITEMS.filter((i) => (cart[i.id] ?? 0) > 0).map(
                (item) => (
                  <div key={item.id} className="ts-ticket-row">
                    <span>
                      {cart[item.id]}&times; {item.name}
                    </span>
                    <span>&#8377;{item.price * (cart[item.id] ?? 0)}</span>
                  </div>
                )
              )
            )}
          </div>
          <div className="ts-ticket-total">
            <span className="m">Subtotal</span>
            <strong>&#8377;{totalPrice}</strong>
          </div>
          <button
            type="button"
            className={`ts-send-btn${sent ? " is-sent" : ""}`}
            disabled={totalCount === 0}
            onClick={() => setSent(true)}
          >
            {sent ? "Order sent (demo)" : "Place order \u2192"}
          </button>
        </div>
      </div>

      <span className="m stage-caption">
        Interactive preview &nbsp;/&nbsp; Tap dishes to try
      </span>
    </div>
  );
}

function ZonoFitAppCard({
  cardRef,
}: {
  cardRef: (el: HTMLElement | null) => void;
}) {
  const reelRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const scrollToSlide = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(ZONO_APP_SLIDES.length - 1, idx));
    setActiveSlide(clamped);
    const el = slideRefs.current[clamped];
    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, []);

  const stepReel = (delta: number) => {
    const reel = reelRef.current;
    if (!reel) return;
    const next = Math.max(
      0,
      Math.min(ZONO_APP_SLIDES.length - 1, activeSlide + delta)
    );
    scrollToSlide(next);
  };

  // Sync active tab as user scrolls the horizontal gallery strip
  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const center = reel.scrollLeft + reel.clientWidth / 2;
        let closest = 0;
        let minDist = Infinity;
        slideRefs.current.forEach((el, idx) => {
          if (!el) return;
          const elCenter = el.offsetLeft + el.offsetWidth / 2;
          const dist = Math.abs(elCenter - center);
          if (dist < minDist) {
            minDist = dist;
            closest = idx;
          }
        });
        setActiveSlide(closest);
      });
    };

    reel.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      reel.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Lightbox keyboard controls + scroll lock
  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIdx(null);
      if (event.key === "ArrowRight") {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % ZONO_APP_SLIDES.length
        );
      }
      if (event.key === "ArrowLeft") {
        setLightboxIdx((i) =>
          i === null
            ? null
            : (i - 1 + ZONO_APP_SLIDES.length) % ZONO_APP_SLIDES.length
        );
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx]);

  const currentLightbox =
    lightboxIdx !== null ? ZONO_APP_SLIDES[lightboxIdx] : null;

  return (
    <>
      <article ref={cardRef} className="pj-zono-card">
        <div className="pj-zono-top">
          <div className="pj-info">
            <div>
              <div className="m">02 &nbsp;Mobile app &nbsp;/&nbsp; Fitness</div>
              <h3 className="d t">
                Zono
                <br />
                Fit
              </h3>
            </div>
            <div>
              <p>
                Pay per visit, not per month. Members pick their gym, book slots
                in seconds, check in with a pass, track a 12-month habit
                journey, and turn unused value into credits.
              </p>
              <div className="pj-stack">
                <span>React Native</span>
                <span>Expo</span>
                <span>Google Play</span>
                <span>App only</span>
              </div>
              <a
                href="https://zonofit.com"
                target="_blank"
                rel="noopener noreferrer"
                className="pj-cta"
              >
                Visit zonofit.com <span className="arr">&rarr;</span>
              </a>
            </div>
          </div>

          <div
            className="stage stage--zono-banner"
            onPointerMove={applyTilt}
            onPointerLeave={resetTilt}
          >
            <div className="stage-glare" aria-hidden="true" />
            <div className="stage-tilt zono-banner-frame">
              <Image
                src="/img/zonofit/banner.jpg"
                alt="ZonoFit app feature graphic — Pay per visit, not per month."
                fill
                sizes="(max-width: 900px) 100vw, 640px"
                className="zono-banner-img"
              />
            </div>
            <span className="m stage-caption stage-caption--dark">
              Google Play feature banner &nbsp;/&nbsp; 07 app screens below
            </span>
          </div>
        </div>

        <div className="zono-gallery">
          <div className="zono-gallery-head">
            <div className="zono-pills" role="tablist" aria-label="ZonoFit app screens">
              {ZONO_APP_SLIDES.map((slide, idx) => (
                <button
                  key={slide.index}
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === idx}
                  className={`zono-tab-pill${activeSlide === idx ? " is-active" : ""}`}
                  onClick={() => scrollToSlide(idx)}
                >
                  <span>{slide.index}</span> {slide.label}
                </button>
              ))}
            </div>

            <div className="zono-reel-nav">
              <button
                type="button"
                aria-label="Previous screen"
                disabled={activeSlide === 0}
                onClick={() => stepReel(-1)}
              >
                &larr;
              </button>
              <button
                type="button"
                aria-label="Next screen"
                disabled={activeSlide === ZONO_APP_SLIDES.length - 1}
                onClick={() => stepReel(1)}
              >
                &rarr;
              </button>
            </div>
          </div>

          <div ref={reelRef} className="zono-reel">
            {ZONO_APP_SLIDES.map((slide, idx) => (
              <button
                key={slide.index}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                type="button"
                className={`zono-slide-card${activeSlide === idx ? " is-active" : ""}`}
                aria-label={`Expand screen ${slide.index}: ${slide.title}`}
                onClick={() => setLightboxIdx(idx)}
              >
                <div className="zono-slide-frame">
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 640px) 72vw, 240px"
                    className="zono-slide-img"
                  />
                </div>
                <div className="zono-slide-cap">
                  <span className="m">{slide.index}</span>
                  <span>{slide.label}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="m zono-gallery-hint">
            Scroll horizontally &nbsp;/&nbsp; Click any screen to enlarge
          </div>
        </div>
      </article>

      {currentLightbox && lightboxIdx !== null && (
        <div
          className="zono-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`ZonoFit screen ${currentLightbox.index}: ${currentLightbox.title}`}
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="zono-lightbox-inner"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="zono-lightbox-bar">
              <div>
                <span className="m zono-lb-idx">
                  Screen {currentLightbox.index} / 0{ZONO_APP_SLIDES.length}
                </span>
                <div className="zono-lb-title">{currentLightbox.title}</div>
              </div>
              <button
                type="button"
                className="zono-lb-close"
                aria-label="Close preview"
                onClick={() => setLightboxIdx(null)}
              >
                &times;
              </button>
            </div>

            <div className="zono-lightbox-stage">
              <button
                type="button"
                className="zono-lb-arrow"
                aria-label="Previous screenshot"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + ZONO_APP_SLIDES.length) %
                      ZONO_APP_SLIDES.length
                  )
                }
              >
                &larr;
              </button>
              <div className="zono-lightbox-frame">
                <Image
                  src={currentLightbox.src}
                  alt={currentLightbox.alt}
                  fill
                  sizes="(max-width: 640px) 84vw, 420px"
                  className="zono-slide-img"
                />
              </div>
              <button
                type="button"
                className="zono-lb-arrow"
                aria-label="Next screenshot"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % ZONO_APP_SLIDES.length)
                }
              >
                &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SelectedWork() {
  const firstRef = useRef<HTMLElement | null>(null);
  const secondRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const updateDepth = () => {
      rafId = 0;
      const first = firstRef.current;
      const second = secondRef.current;
      if (!first || !second) return;

      const firstRect = first.getBoundingClientRect();
      const secondRect = second.getBoundingClientRect();

      if (
        window.innerWidth <= 900 ||
        window.innerHeight <= 740 ||
        firstRect.height > window.innerHeight - 96
      ) {
        first.style.transform = "";
        first.style.filter = "";
        return;
      }

      const overlap = Math.max(
        0,
        Math.min(
          1,
          (firstRect.bottom - secondRect.top) / Math.max(firstRect.height, 1)
        )
      );

      const scale = 1 - overlap * 0.055;
      const shiftY = -overlap * 14;
      first.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      first.style.filter = `brightness(${(1 - overlap * 0.14).toFixed(3)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateDepth);
    };

    updateDepth();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="work"
      className="pad"
      style={{ paddingTop: 120, paddingBottom: 80 }}
    >
      <div
        className="rv"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 20,
          marginBottom: 64,
        }}
      >
        <h2 className="d" style={{ fontSize: "clamp(48px,8vw,120px)" }}>
          Selected
          <br />
          work
        </h2>
        <div className="m">003 &nbsp;Scroll to stack</div>
      </div>

      {/* 01 · Table Secret (stays sticky until completed, then ZonoFit stacks cleanly over it) */}
      <article
        ref={firstRef}
        className="pj pj-card pj-card--first"
        style={{ top: "88px", background: "#e2c48d" }}
      >
        <div className="pj-info">
          <div>
            <div className="m" style={{ color: "#111110" }}>
              01 &nbsp;Mobile app &nbsp;/&nbsp; Restaurants
            </div>
            <h3 className="d t">
              Table
              <br />
              Secret
            </h3>
          </div>
          <div>
            <p>
              QR-based menus and ordering for restaurants, built in React
              Native. Fast, app-free table flows from scan to kitchen ticket.
            </p>
            <div className="pj-stack">
              <span>React Native</span>
              <span>Node.js</span>
              <span>Realtime orders</span>
            </div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pj-cta"
            >
              Ask about Table Secret <span className="arr">&rarr;</span>
            </a>
          </div>
        </div>
        <TableSecretStage />
      </article>

      {/* 02 · ZonoFit App (relative sheet that glides cleanly up and stacks over Table Secret) */}
      <ZonoFitAppCard
        cardRef={(el) => {
          secondRef.current = el;
        }}
      />
    </section>
  );
}
