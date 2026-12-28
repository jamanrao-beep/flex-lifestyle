"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { SHOWCASE_PROJECTS } from "../data/portfolio";
import { StarfieldCanvas } from "./StarfieldCanvas";

export function FloatingShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const scene = sceneRef.current;
    if (!section || !scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      scene.style.setProperty("--ry", `${x * 10}deg`);
      scene.style.setProperty("--rx", `${-y * 7}deg`);
    };

    section.addEventListener("pointermove", handlePointerMove);
    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <section ref={sectionRef} className="space" id="more">
      <StarfieldCanvas />

      <div
        className="pad"
        style={{
          position: "relative",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 20,
          marginBottom: 40,
        }}
      >
        <h2 className="d rv" style={{ fontSize: "clamp(48px,8vw,120px)" }}>
          Also
          <br />
          built
        </h2>
        <div className="m" style={{ color: "#a9a69b" }}>
          004 &nbsp;More websites
        </div>
      </div>

      <div className="orbit">
        <div ref={sceneRef} className="scene3d">
          <div
            className="ring"
            style={{ left: "36%", top: "14%", width: 340, height: 340 }}
          />
          <div
            className="ring"
            style={{
              left: "6%",
              top: "52%",
              width: 220,
              height: 220,
              animationDuration: "42s",
            }}
          />

          {SHOWCASE_PROJECTS.map((project) => (
            <a
              key={project.domain}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="fc"
              style={project.style}
            >
              <div className="bw">
                <div className="bar">
                  <i />
                  <i />
                  <i />
                  <span className="m">{project.domain}</span>
                </div>
                <div className="ph shots">
                  {project.screenshots.map((shot, idx) => (
                    <Image
                      key={shot.src}
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(max-width: 900px) 100vw, 352px"
                      className={idx === 1 ? "s2" : undefined}
                      style={
                        shot.animationDelay
                          ? { animationDelay: shot.animationDelay }
                          : undefined
                      }
                    />
                  ))}
                </div>
              </div>
              <div className="m" style={{ color: "#a9a69b", marginTop: 18 }}>
                {project.category}
              </div>
              <div className="d" style={{ fontSize: 28, margin: "10px 0 8px" }}>
                {project.title}
              </div>
              <p>{project.description}</p>
              <span className="lk">
                Visit live site <span className="arr">&rarr;</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
