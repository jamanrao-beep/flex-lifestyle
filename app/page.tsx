import { CapabilitiesPath } from "./components/CapabilitiesPath";
import { FloatingShowcase } from "./components/FloatingShowcase";
import { ParticleTextCanvas } from "./components/ParticleTextCanvas";
import { ScrollGuideBot } from "./components/ScrollGuideBot";
import { WelcomeSplash } from "./components/WelcomeSplash";
import {
  FOOTER_LINKS,
  HERO_CHIPS,
  MARQUEE_ITEMS,
  SELECTED_WORK,
  STATS,
  WHATSAPP_URL,
} from "./data/portfolio";

export default function Home() {
  return (
    <>
      <WelcomeSplash />

      <header className="nav">
        <a
          href="#top"
          className="d"
          style={{ fontSize: 22, letterSpacing: "-.02em" }}
        >
          FLEX LIFESTYLE
        </a>
        <nav style={{ display: "flex", gap: 26, alignItems: "center" }}>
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
          <span className="m">Move your mouse &nbsp;/&nbsp; Scroll</span>
        </div>
      </section>

      <div
        style={{
          background: "#111110",
          color: "#e8e6df",
          overflow: "hidden",
          padding: "22px 0",
        }}
      >
        <div
          className="d"
          style={{
            display: "flex",
            gap: 56,
            width: "max-content",
            animation: "mq 30s linear infinite",
            fontSize: 40,
            whiteSpace: "nowrap",
          }}
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </div>

      <CapabilitiesPath />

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

        {SELECTED_WORK.map((project) => (
          <a
            key={project.index}
            href={project.href}
            {...(project.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="pj"
            style={{ top: project.stickyTop, background: project.background }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 32,
              }}
            >
              <div>
                <div
                  className="m"
                  style={
                    project.metaColor ? { color: project.metaColor } : undefined
                  }
                >
                  {project.meta}
                </div>
                <div className="d t">
                  {project.titleLines[0]}
                  <br />
                  {project.titleLines[1]}
                </div>
              </div>
              <div>
                <p>{project.description}</p>
                <span style={{ fontWeight: 500 }}>
                  {project.ctaLabel} <span className="arr">&rarr;</span>
                </span>
              </div>
            </div>
            <div
              className="shot"
              style={{
                background: project.shotBackground,
                minHeight: 320,
                display: "flex",
                alignItems: "flex-end",
                padding: 20,
              }}
            >
              <span className="m" style={{ color: project.shotLabelColor }}>
                {project.shotLabel}
              </span>
            </div>
          </a>
        ))}
      </section>

      <FloatingShowcase />

      <section
        id="stats"
        className="pad"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(260px,100%),1fr))",
          gap: 32,
          paddingTop: 100,
          paddingBottom: 100,
        }}
      >
        {STATS.map((stat) => (
          <div key={stat.label} className="rv">
            <div className="d" style={{ fontSize: "clamp(72px,9vw,140px)" }}>
              {stat.value}
            </div>
            <div className="m" style={{ marginTop: 14 }}>
              {stat.label}
            </div>
          </div>
        ))}
      </section>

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
        className="pad"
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
