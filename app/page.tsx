import { CapabilitiesPath } from "./components/CapabilitiesPath";
import { FloatingShowcase } from "./components/FloatingShowcase";
import { ParticleTextCanvas } from "./components/ParticleTextCanvas";
import { ScrollGuideBot } from "./components/ScrollGuideBot";
import { ScrollProgressBar } from "./components/ScrollProgressBar";
import { SelectedWork } from "./components/SelectedWork";
import { StatsStrip } from "./components/StatsStrip";
import { WelcomeSplash } from "./components/WelcomeSplash";
import {
  FOOTER_LINKS,
  HERO_CHIPS,
  MARQUEE_ITEMS,
  WHATSAPP_URL,
} from "./data/portfolio";

export default function Home() {
  return (
    <>
      <WelcomeSplash />
      <ScrollProgressBar />

      <header className="nav">
        <a
          href="#top"
          className="d nav-brand"
          style={{ fontSize: 22, letterSpacing: "-.02em" }}
        >
          FLEX LIFESTYLE
        </a>
        <nav className="nav-links" style={{ display: "flex", gap: 26, alignItems: "center" }}>
          <a href="#capabilities" className="m" style={{ color: "#fff" }}>
            Capabilities
          </a>
          <a href="#work" className="m" style={{ color: "#fff" }}>
            Work
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="pill"
          >
            Let&apos;s talk
          </a>
        </nav>
      </header>

      <section id="top" className="hero">
        <ParticleTextCanvas text="FLEX LIFESTYLE" disperse stackLines />
        <div className="hk">
          <span className="m">Welcome</span>
        </div>
        <div className="hc">
          {HERO_CHIPS.map((chip) => (
            <span key={chip}>{chip}</span>
          ))}
        </div>
        <div className="hs" />
        <h1 className="sr">FLEX LIFESTYLE</h1>
        <div className="foot">
          <p
            style={{
              margin: 0,
              maxWidth: 380,
              fontSize: 17,
              lineHeight: 1.5,
              color: "#d6d3ca",
            }}
          >
            We build the apps people return to. Mobile apps, websites and
            backends from a team of four.
          </p>
          <span className="m hero-foot-hint">Move your mouse &nbsp;/&nbsp; Scroll</span>
        </div>
      </section>

      <div className="marquee-wrap">
        <div className="d marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
            <span key={`${item}-${index}`} className="marquee-item">
              <span>{item}</span>
              <span className="marquee-sep" aria-hidden="true">
                &#9670;
              </span>
            </span>
          ))}
        </div>
      </div>

      <CapabilitiesPath />

      <SelectedWork />

      <FloatingShowcase />

      <StatsStrip />

      <section
        id="contact"
        className="cta"
        style={{
          position: "relative",
          background: "#0b0b0a",
          color: "#eceae3",
          minHeight: 640,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
        }}
      >
        <ParticleTextCanvas text="Let's build" />
        <h2 className="sr">Let&apos;s build something together</h2>
        <div
          className="pad"
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 48,
          }}
        >
          <span className="m">005 &nbsp;Start a project &nbsp;/&nbsp; +91 63058 29190</span>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
          >
            Chat on WhatsApp <span className="arr">&rarr;</span>
          </a>
        </div>
      </section>

      <footer
        className="pad site-footer"
        style={{
          background: "#0b0b0a",
          color: "#bdbab0",
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 14,
          paddingBottom: 14,
          borderTop: "1px solid #2c2b28",
        }}
      >
        <span className="m">&copy; 2026 FLEX LIFESTYLE</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: "6px 24px" }}>
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              className="m ft"
              href={link.href}
              {...(link.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {link.label}
            </a>
          ))}
        </span>
      </footer>

      <ScrollGuideBot />
    </>
  );
}
