"use client";

import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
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

const ZONO_VIEWS = [
  {
    id: "overview",
    label: "01 Overview",
    caption: "Gym fees, never wasted.",
    src: "/img/zono-a.jpg",
    alt: "ZonoFit website homepage showing Gym fees, never wasted.",
  },
  {
    id: "credits",
    label: "02 Credits",
    caption: "Missed 15 days? No problem.",
    src: "/img/zono-b.jpg",
    alt: "ZonoFit comparison showing missed days turning into credits.",
  },
] as const;

function applyTilt(event: ReactPointerEvent<HTMLDivElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const nx = (event.clientX - rect.left) / rect.width;
  const ny = (event.clientY - rect.top) / rect.height;
  el.style.setProperty("--rx", `${((0.5 - ny) * 8).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${((nx - 0.5) * 10).toFixed(2)}deg`);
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
        <div className="ts-phone" aria-label="Interactive Table Secret menu preview">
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
              <p className="ts-ticket-empty">Tap + Add on a dish to test ordering.</p>
            ) : (
              ALL_MENU_ITEMS.filter((i) => (cart[i.id] ?? 0) > 0).map((item) => (
                <div key={item.id} className="ts-ticket-row">
                  <span>
                    {cart[item.id]}&times; {item.name}
                  </span>
                  <span>&#8377;{item.price * (cart[item.id] ?? 0)}</span>
                </div>
              ))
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

function ZonoFitStage() {
  const [activeView, setActiveView] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveView((prev) => (prev + 1) % ZONO_VIEWS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = ZONO_VIEWS[activeView];

  return (
    <div
      className="stage stage--zono"
      onPointerMove={applyTilt}
      onPointerLeave={(event) => {
        resetTilt(event);
        setPaused(false);
      }}
      onPointerEnter={() => setPaused(true)}
    >
      <div className="stage-glare" aria-hidden="true" />

      <div className="stage-tilt zono-layout">
        <div className="zono-browser">
          <div className="zono-bar">
            <div className="zono-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <span className="m zono-url">zonofit.app</span>
            <div className="zono-switch" role="tablist" aria-label="ZonoFit screens">
              {ZONO_VIEWS.map((view, idx) => (
                <button
                  key={view.id}
                  type="button"
                  role="tab"
                  aria-selected={activeView === idx}
                  className={`zono-switch-btn${activeView === idx ? " is-active" : ""}`}
                  onClick={() => {
                    setActiveView(idx);
                    setPaused(true);
                  }}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </div>

          <div className="zono-viewport">
            {ZONO_VIEWS.map((view, idx) => (
              <div
                key={view.id}
                className={`zono-slide${activeView === idx ? " is-active" : ""}`}
              >
                <Image
                  src={view.src}
                  alt={view.alt}
                  fill
                  sizes="(max-width: 900px) 100vw, 560px"
                  className="zono-img"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="zono-pass">
          <div className="zono-pass-head">
            <span className="m">ZonoFit Pass</span>
            <span className="zono-pill">Google Play</span>
          </div>
          <div className="zono-pass-metric">
            <div>
              <span className="m">You paid</span>
              <strong>&#8377;3,000</strong>
            </div>
            <div>
              <span className="m">Days missed</span>
              <strong>15</strong>
            </div>
          </div>
          <div className="zono-pass-bar" aria-hidden="true">
            <span />
          </div>
          <span className="m zono-pass-foot">{current.caption}</span>
        </div>
      </div>

      <span className="m stage-caption stage-caption--dark">
        Live screenshots &nbsp;/&nbsp; Switch tabs to inspect
      </span>
    </div>
  );
}

export function SelectedWork() {
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const updateDepth = () => {
      rafId = 0;
      const cards = cardRefs.current;
      const first = cards[0];
      const second = cards[1];
      if (!first || !second) return;

      const firstRect = first.getBoundingClientRect();
      const secondRect = second.getBoundingClientRect();

      if (
        window.innerWidth <= 900 ||
        window.innerHeight <= 760 ||
        firstRect.height > window.innerHeight - 108
      ) {
        first.style.transform = "";
        first.style.filter = "";
        return;
      }

      const overlap = Math.max(
        0,
        Math.min(1, (firstRect.bottom - secondRect.top) / Math.max(firstRect.height, 1))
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
      style={{ paddingTop: 120, paddingBottom: 60 }}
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

      {/* 01 · Table Secret */}
      <article
        ref={(el) => {
          cardRefs.current[0] = el;
        }}
        className="pj pj-card"
        style={{ top: "96px", background: "#e2c48d" }}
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

      {/* 02 · ZonoFit */}
      <article
        ref={(el) => {
          cardRefs.current[1] = el;
        }}
        className="pj pj-card"
        style={{ top: "112px", background: "#f4f2ec" }}
      >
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
              Users turn money into credits and walk into any partner gym. Live
              on Google Play with a fast landing experience built to convert.
            </p>
            <div className="pj-stack">
              <span>React Native</span>
              <span>Credits wallet</span>
              <span>Google Play</span>
            </div>
            <a
              href="https://zonofit.app"
              target="_blank"
              rel="noopener noreferrer"
              className="pj-cta"
            >
              Visit zonofit.app <span className="arr">&rarr;</span>
            </a>
          </div>
        </div>
        <ZonoFitStage />
      </article>
    </section>
  );
}
