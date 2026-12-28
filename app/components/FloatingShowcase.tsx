"use client";

import Image from "next/image";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SHOWCASE_PROJECTS, type ShowcaseProject } from "../data/portfolio";
import { StarfieldCanvas } from "./StarfieldCanvas";

type FilterKey = "all" | "websites" | "apps" | "store";
type ViewMode = "orbit" | "stage" | "index";

const DOMAIN_FILTER: Record<string, Exclude<FilterKey, "all">> = {
  "zonofit.com": "websites",
  "synascolection.com": "store",
  "sainicahealthcare.com": "websites",
  "badrikedardevelopers.com": "websites",
  "hotelkamalresidency.com": "websites",
  "publixoai.com": "apps",
  "crmbkd.com": "apps",
};

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "websites", label: "Websites" },
  { key: "apps", label: "Apps & AI" },
  { key: "store", label: "Store" },
];

type OrbitStyle = CSSProperties & {
  "--z": string;
  "--d": string;
  "--dl": string;
};

const ORBIT_SLOTS: OrbitStyle[] = [
  { left: "2%", top: "90px", "--z": "55px", "--d": "10s", "--dl": "-1s" },
  { left: "54%", top: "130px", "--z": "-100px", "--d": "9s", "--dl": "-2s" },
  { left: "7%", top: "610px", "--z": "-35px", "--d": "11s", "--dl": "-4s" },
  { left: "56%", top: "650px", "--z": "100px", "--d": "10s", "--dl": "-6s" },
  { left: "3%", top: "1130px", "--z": "55px", "--d": "8.5s", "--dl": "-2.5s" },
  { left: "53%", top: "1160px", "--z": "-80px", "--d": "12s", "--dl": "-4.5s" },
  { left: "28%", top: "1650px", "--z": "45px", "--d": "9.5s", "--dl": "-7s" },
];

function padIndex(n: number): string {
  return String(n + 1).padStart(2, "0");
}

function tiltStage(event: ReactPointerEvent<HTMLDivElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const nx = (event.clientX - rect.left) / rect.width;
  const ny = (event.clientY - rect.top) / rect.height;
  el.style.setProperty("--rx", `${((0.5 - ny) * 6).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${((nx - 0.5) * 8).toFixed(2)}deg`);
  el.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
  el.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);
}

function clearTilt(event: ReactPointerEvent<HTMLDivElement>) {
  const el = event.currentTarget;
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
}

export function FloatingShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("orbit");
  const [selectedDomain, setSelectedDomain] = useState<string>(
    SHOWCASE_PROJECTS[0].domain
  );
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const filteredProjects = useMemo(() => {
    if (filter === "all") return SHOWCASE_PROJECTS;
    return SHOWCASE_PROJECTS.filter(
      (project) => DOMAIN_FILTER[project.domain] === filter
    );
  }, [filter]);

  const activeIndex = useMemo(() => {
    const idx = filteredProjects.findIndex((p) => p.domain === selectedDomain);
    return idx >= 0 ? idx : 0;
  }, [filteredProjects, selectedDomain]);

  const activeProject: ShowcaseProject =
    filteredProjects[activeIndex] ?? SHOWCASE_PROJECTS[0];

  const selectProject = (project: ShowcaseProject, pauseAuto = true) => {
    setSelectedDomain(project.domain);
    setActiveShotIdx(0);
    if (pauseAuto) setPaused(true);
  };

  const stepProject = (delta: number) => {
    const len = filteredProjects.length;
    if (len === 0) return;
    const next = filteredProjects[(activeIndex + delta + len) % len];
    selectProject(next, true);
  };

  // Gentle 3D space perspective tilt for Orbit view
  useEffect(() => {
    if (viewMode !== "orbit") return;
    const section = sectionRef.current;
    const scene = sceneRef.current;
    if (!section || !scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      scene.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
      scene.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    };

    section.addEventListener("pointermove", handlePointerMove);
    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
    };
  }, [viewMode]);

  // Gentle auto-toggle between 2 screenshots of the currently focused project
  useEffect(() => {
    if (viewMode !== "stage" || paused || activeProject.screenshots.length < 2) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveShotIdx((prev) => (prev + 1) % activeProject.screenshots.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [viewMode, paused, activeProject.domain, activeProject.screenshots.length]);

  const filterCounts = useMemo(() => {
    return {
      all: SHOWCASE_PROJECTS.length,
      websites: SHOWCASE_PROJECTS.filter(
        (p) => DOMAIN_FILTER[p.domain] === "websites"
      ).length,
      apps: SHOWCASE_PROJECTS.filter((p) => DOMAIN_FILTER[p.domain] === "apps")
        .length,
      store: SHOWCASE_PROJECTS.filter(
        (p) => DOMAIN_FILTER[p.domain] === "store"
      ).length,
    };
  }, []);

  const globalIdx = SHOWCASE_PROJECTS.findIndex(
    (p) => p.domain === activeProject.domain
  );

  // Adjust Orbit container height cleanly based on how many filtered cards show
  const orbitHeight = useMemo(() => {
    const count = filteredProjects.length;
    if (count <= 2) return 590;
    if (count <= 4) return 1130;
    if (count <= 6) return 1650;
    return 2130;
  }, [filteredProjects.length]);

  return (
    <section
      ref={sectionRef}
      className="space showcase-v2"
      id="more"
      onKeyDown={(event) => {
        if (viewMode !== "stage") return;
        if (event.key === "ArrowRight") stepProject(1);
        if (event.key === "ArrowLeft") stepProject(-1);
      }}
    >
      <StarfieldCanvas />

      <div className="pad showcase-shell">
        <div className="showcase-top">
          <div>
            <div className="m" style={{ color: "#a9a69b", marginBottom: 14 }}>
              004 &nbsp;More websites &nbsp;/&nbsp; {SHOWCASE_PROJECTS.length} live builds
            </div>
            <h2 className="d rv" style={{ fontSize: "clamp(48px,8vw,116px)" }}>
              Also
              <br />
              built
            </h2>
          </div>

          <div className="showcase-toolbar">
            <div
              className="showcase-filters"
              role="tablist"
              aria-label="Filter projects"
            >
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.key}
                  className={`sc-filter-btn${filter === tab.key ? " is-active" : ""}`}
                  onClick={() => {
                    setFilter(tab.key);
                    setActiveShotIdx(0);
                    const nextList =
                      tab.key === "all"
                        ? SHOWCASE_PROJECTS
                        : SHOWCASE_PROJECTS.filter(
                            (p) => DOMAIN_FILTER[p.domain] === tab.key
                          );
                    if (nextList[0]) setSelectedDomain(nextList[0].domain);
                  }}
                >
                  {tab.label} <span>{filterCounts[tab.key]}</span>
                </button>
              ))}
            </div>

            <div className="showcase-views" role="group" aria-label="View mode">
              {(["orbit", "stage", "index"] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={viewMode === mode}
                  className={`sc-view-btn${viewMode === mode ? " is-active" : ""}`}
                  onClick={() => setViewMode(mode)}
                >
                  {mode === "orbit" ? "Orbit" : mode === "stage" ? "Stage" : "Index"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {viewMode === "orbit" && (
          <div className="orbit orbit-v2" style={{ height: orbitHeight }}>
            <div ref={sceneRef} className="scene3d">
              <div
                className="ring"
                style={{ left: "35%", top: "10%", width: 340, height: 340 }}
              />
              <div
                className="ring"
                style={{
                  left: "5%",
                  top: "44%",
                  width: 240,
                  height: 240,
                  animationDuration: "44s",
                }}
              />
              <div
                className="ring"
                style={{
                  right: "6%",
                  top: "68%",
                  width: 200,
                  height: 200,
                  animationDuration: "36s",
                }}
              />

              {filteredProjects.map((project, idx) => (
                <a
                  key={project.domain}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fc fc-v2"
                  style={ORBIT_SLOTS[idx] ?? ORBIT_SLOTS[0]}
                >
                  <div className="bw">
                    <div className="bar">
                      <i />
                      <i />
                      <i />
                      <span className="m">{project.domain}</span>
                    </div>
                    <div className="ph shots">
                      {project.screenshots.map((shot, sIdx) => (
                        <Image
                          key={shot.src}
                          src={shot.src}
                          alt={shot.alt}
                          fill
                          sizes="(max-width: 900px) 100vw, 420px"
                          className={sIdx === 1 ? "s2" : undefined}
                          style={
                            shot.animationDelay
                              ? { animationDelay: shot.animationDelay }
                              : undefined
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <div className="fc-meta-row">
                    <span className="m" style={{ color: "#e2c48d" }}>
                      {padIndex(idx)}
                    </span>
                    <span className="m" style={{ color: "#a9a69b" }}>
                      {project.category}
                    </span>
                  </div>
                  <div className="d" style={{ fontSize: 28, margin: "8px 0 8px" }}>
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
        )}

        {viewMode === "stage" && (
          <>
            <div
              className="sc-spotlight"
              onPointerMove={tiltStage}
              onPointerLeave={(event) => {
                clearTilt(event);
                setPaused(false);
              }}
              onPointerEnter={() => setPaused(true)}
            >
              <div className="sc-spot-glare" aria-hidden="true" />

              <div className="sc-spot-meta">
                <div className="sc-spot-kicker">
                  <span className="m sc-spot-num">
                    {padIndex(globalIdx)} / {padIndex(SHOWCASE_PROJECTS.length - 1)}
                  </span>
                  <span className="sc-spot-cat">{activeProject.category}</span>
                </div>

                <h3 className="d sc-spot-title">{activeProject.title}</h3>
                <p className="sc-spot-desc">{activeProject.description}</p>

                <div className="sc-spot-domain m">{activeProject.domain}</div>

                <div className="sc-spot-actions">
                  <a
                    href={activeProject.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sc-visit-btn"
                  >
                    Visit live site <span className="arr">&rarr;</span>
                  </a>

                  {filteredProjects.length > 1 && (
                    <div className="sc-step-btns">
                      <button
                        type="button"
                        aria-label="Previous project"
                        onClick={() => stepProject(-1)}
                      >
                        &larr;
                      </button>
                      <button
                        type="button"
                        aria-label="Next project"
                        onClick={() => stepProject(1)}
                      >
                        &rarr;
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="sc-spot-frame-wrap">
                <div className="sc-spot-browser">
                  <div className="sc-browser-bar">
                    <div className="sc-bar-marks" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </div>
                    <span className="m sc-bar-url">{activeProject.domain}</span>
                    {activeProject.screenshots.length > 1 && (
                      <div
                        className="sc-shot-tabs"
                        role="tablist"
                        aria-label="Screenshots"
                      >
                        {activeProject.screenshots.map((shot, idx) => (
                          <button
                            key={shot.src}
                            type="button"
                            role="tab"
                            aria-selected={activeShotIdx === idx}
                            className={`sc-shot-tab${
                              activeShotIdx === idx ? " is-active" : ""
                            }`}
                            onClick={() => {
                              setActiveShotIdx(idx);
                              setPaused(true);
                            }}
                          >
                            0{idx + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="sc-browser-screen">
                    {activeProject.screenshots.map((shot, idx) => (
                      <div
                        key={shot.src}
                        className={`sc-screen-slide${
                          activeShotIdx === idx ? " is-active" : ""
                        }`}
                      >
                        <Image
                          src={shot.src}
                          alt={shot.alt}
                          fill
                          sizes="(max-width: 980px) 100vw, 760px"
                          className="sc-screen-img"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="sc-reel" role="group" aria-label="All built websites">
              {filteredProjects.map((project, idx) => {
                const isActive = project.domain === activeProject.domain;
                return (
                  <button
                    key={project.domain}
                    type="button"
                    aria-pressed={isActive}
                    className={`sc-thumb${isActive ? " is-active" : ""}`}
                    onClick={() => selectProject(project, true)}
                    onMouseEnter={() => selectProject(project, true)}
                  >
                    <div className="sc-thumb-img-wrap">
                      <Image
                        src={project.screenshots[0].src}
                        alt={project.screenshots[0].alt}
                        fill
                        sizes="(max-width: 900px) 48vw, 240px"
                        className="sc-thumb-img"
                      />
                    </div>
                    <div className="sc-thumb-meta">
                      <span className="m sc-thumb-num">{padIndex(idx)}</span>
                      <div className="sc-thumb-title">{project.title}</div>
                      <div className="m sc-thumb-cat">{project.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {viewMode === "index" && (
          <div className="sc-index-layout">
            <ul className="sc-index-list">
              {filteredProjects.map((project, idx) => {
                const isActive = project.domain === activeProject.domain;
                return (
                  <li
                    key={project.domain}
                    className={`sc-index-row${isActive ? " is-active" : ""}`}
                    onMouseEnter={() => selectProject(project, true)}
                  >
                    <button
                      type="button"
                      className="sc-index-select"
                      onClick={() => selectProject(project, true)}
                    >
                      <span className="m sc-idx-n">{padIndex(idx)}</span>
                      <span className="d sc-idx-title">{project.title}</span>
                      <span className="m sc-idx-cat">{project.category}</span>
                    </button>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sc-idx-ext"
                      aria-label={`Visit ${project.title}`}
                    >
                      &#8599;
                    </a>
                  </li>
                );
              })}
            </ul>

            <aside className="sc-index-preview">
              <div className="sc-spot-browser">
                <div className="sc-browser-bar">
                  <div className="sc-bar-marks" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="m sc-bar-url">{activeProject.domain}</span>
                </div>
                <div className="sc-browser-screen">
                  <Image
                    src={activeProject.screenshots[0].src}
                    alt={activeProject.screenshots[0].alt}
                    fill
                    sizes="(max-width: 980px) 100vw, 520px"
                    className="sc-screen-img"
                  />
                </div>
              </div>
              <div className="sc-index-info">
                <p>{activeProject.description}</p>
                <a
                  href={activeProject.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sc-visit-btn"
                >
                  Visit {activeProject.domain} <span className="arr">&rarr;</span>
                </a>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
