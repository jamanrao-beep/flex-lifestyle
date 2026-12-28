"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { CAPABILITIES } from "../data/portfolio";

interface NodePoint {
  x: number;
  y: number;
}

interface MeasuredPath {
  width: number;
  height: number;
  d: string;
  lengths: number[];
  totalLength: number;
}

function buildSmoothPath(points: NodePoint[], isMobile: boolean): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const dy = curr.y - prev.y;

    if (isMobile) {
      // Gentle vertical flow on mobile rail
      const sway = i % 2 === 0 ? -4 : 4;
      const cx1 = prev.x + sway;
      const cy1 = prev.y + dy * 0.35;
      const cx2 = curr.x - sway;
      const cy2 = curr.y - dy * 0.35;
      d += ` C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    } else {
      // Sweeping S-curve flowing naturally between alternating left/right milestones
      const cp1x = prev.x;
      const cp1y = prev.y + dy * 0.56;
      const cp2x = curr.x;
      const cp2y = curr.y - dy * 0.56;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
  }
  return d;
}

function findPathLengthsForPoints(
  pathEl: SVGPathElement,
  points: NodePoint[],
  totalLength: number
): number[] {
  if (points.length === 0 || totalLength === 0) return [];
  if (points.length === 1) return [0];

  const samples = 240;
  const result = new Array<number>(points.length).fill(0);
  let searchStart = 0;

  for (let pIdx = 0; pIdx < points.length; pIdx++) {
    if (pIdx === 0) {
      result[pIdx] = 0;
      continue;
    }
    if (pIdx === points.length - 1) {
      result[pIdx] = totalLength;
      continue;
    }

    const target = points[pIdx];
    let bestLen = searchStart;
    let bestDist = Infinity;

    for (let s = 0; s <= samples; s++) {
      const len =
        searchStart + ((totalLength - searchStart) * s) / samples;
      const pt = pathEl.getPointAtLength(len);
      const dist = (pt.x - target.x) ** 2 + (pt.y - target.y) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        bestLen = len;
      }
    }

    // Refine locally around bestLen
    const step = (totalLength - searchStart) / samples;
    const fineStart = Math.max(searchStart, bestLen - step);
    const fineEnd = Math.min(totalLength, bestLen + step);
    for (let f = 0; f <= 20; f++) {
      const len = fineStart + ((fineEnd - fineStart) * f) / 20;
      const pt = pathEl.getPointAtLength(len);
      const dist = (pt.x - target.x) ** 2 + (pt.y - target.y) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        bestLen = len;
      }
    }

    result[pIdx] = bestLen;
    searchStart = bestLen;
  }

  return result;
}

export function CapabilitiesPath() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const measurePathRef = useRef<SVGPathElement | null>(null);
  const activeStrokeRef = useRef<SVGPathElement | null>(null);
  const goldStrokeRef = useRef<SVGPathElement | null>(null);
  const flowStrokeRef = useRef<SVGPathElement | null>(null);
  const maskStrokeRef = useRef<SVGPathElement | null>(null);
  const orbRef = useRef<SVGGElement | null>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const maskId = `cap-flow-mask-${useId().replace(/:/g, "")}`;

  const [measured, setMeasured] = useState<MeasuredPath | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [reachedIndex, setReachedIndex] = useState<number>(0);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const reducedMotionRef = useRef(false);
  const scrollRatioRef = useRef(0);
  const currentRatioRef = useRef(0);
  const hoveredIndexRef = useRef<number | null>(null);
  const selectedIndexRef = useRef<number | null>(null);
  const measuredRef = useRef<MeasuredPath | null>(null);
  const reachedRef = useRef<number>(0);
  const activeRef = useRef<number>(0);

  useEffect(() => {
    hoveredIndexRef.current = hoveredIndex;
  }, [hoveredIndex]);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    measuredRef.current = measured;
  }, [measured]);

  const measureGeometry = useCallback(() => {
    const track = trackRef.current;
    const measureEl = measurePathRef.current;
    if (!track || !measureEl) return;

    const mobile = window.innerWidth <= 860;
    setIsMobile(mobile);

    const trackRect = track.getBoundingClientRect();
    const width = trackRect.width;
    const height = trackRect.height;
    if (!width || !height) return;

    const points: NodePoint[] = [];
    for (let i = 0; i < CAPABILITIES.length; i++) {
      const pin = pinRefs.current[i];
      if (!pin) continue;
      const r = pin.getBoundingClientRect();
      points.push({
        x: r.left - trackRect.left + r.width / 2,
        y: r.top - trackRect.top + r.height / 2,
      });
    }

    if (points.length !== CAPABILITIES.length) return;

    const d = buildSmoothPath(points, mobile);
    measureEl.setAttribute("d", d);
    const totalLength = measureEl.getTotalLength();
    const lengths = findPathLengthsForPoints(measureEl, points, totalLength);

    setMeasured({ width, height, d, lengths, totalLength });
  }, []);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const frame = window.requestAnimationFrame(measureGeometry);
    const track = trackRef.current;
    const resizeObserver = new ResizeObserver(() => {
      measureGeometry();
    });
    if (track) resizeObserver.observe(track);
    window.addEventListener("resize", measureGeometry);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", measureGeometry);
    };
  }, [measureGeometry]);

  useEffect(() => {
    const updateScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const viewportAnchor = window.innerHeight * 0.58;
      const raw = (viewportAnchor - rect.top) / Math.max(rect.height, 1);
      scrollRatioRef.current = Math.max(0, Math.min(1, raw));
    };

    updateScrollTarget();
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("resize", updateScrollTarget);

    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const data = measuredRef.current;
      const pathEl = measurePathRef.current;
      if (!data || !pathEl || data.totalLength <= 0) return;

      const focusIdx = hoveredIndexRef.current ?? selectedIndexRef.current;
      const targetRatio =
        reducedMotionRef.current
          ? focusIdx !== null
            ? data.lengths[focusIdx] / data.totalLength
            : 1
          : focusIdx !== null
            ? data.lengths[focusIdx] / data.totalLength
            : scrollRatioRef.current;

      const lerpFactor = reducedMotionRef.current ? 1 : 0.1;
      const diff = targetRatio - currentRatioRef.current;
      if (Math.abs(diff) > 0.0004) {
        currentRatioRef.current += diff * lerpFactor;
      } else {
        currentRatioRef.current = targetRatio;
      }

      const drawnLen = Math.max(
        0,
        Math.min(data.totalLength, currentRatioRef.current * data.totalLength)
      );
      const dashOffset = data.totalLength - drawnLen;

      if (activeStrokeRef.current) {
        activeStrokeRef.current.style.strokeDashoffset = `${dashOffset.toFixed(1)}`;
      }
      if (goldStrokeRef.current) {
        goldStrokeRef.current.style.strokeDashoffset = `${dashOffset.toFixed(1)}`;
      }
      if (flowStrokeRef.current) {
        flowStrokeRef.current.style.strokeDashoffset = `${dashOffset.toFixed(1)}`;
      }
      if (maskStrokeRef.current) {
        maskStrokeRef.current.style.strokeDashoffset = `${dashOffset.toFixed(1)}`;
      }

      if (orbRef.current) {
        const pt = pathEl.getPointAtLength(drawnLen);
        orbRef.current.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`
        );
      }

      // Compute furthest reached node and closest active node
      let furthest = 0;
      let closest = 0;
      let closestDist = Infinity;
      for (let i = 0; i < data.lengths.length; i++) {
        if (drawnLen + 14 >= data.lengths[i]) {
          furthest = i;
        }
        const d = Math.abs(drawnLen - data.lengths[i]);
        if (d < closestDist) {
          closestDist = d;
          closest = i;
        }
      }

      if (furthest !== reachedRef.current) {
        reachedRef.current = furthest;
        setReachedIndex(furthest);
      }

      const displayActive = focusIdx ?? closest;
      if (displayActive !== activeRef.current) {
        activeRef.current = displayActive;
        setActiveIndex(displayActive);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("resize", updateScrollTarget);
    };
  }, []);

  const jumpToCapability = useCallback((index: number, shouldScroll = true) => {
    const clamped = Math.max(0, Math.min(CAPABILITIES.length - 1, index));
    setSelectedIndex(clamped);
    setActiveIndex(clamped);
    if (shouldScroll) {
      const card = cardRefs.current[clamped];
      if (card) {
        card.scrollIntoView({
          behavior: reducedMotionRef.current ? "auto" : "smooth",
          block: "center",
        });
      }
    }
  }, []);

  const activeCapability = CAPABILITIES[activeIndex] ?? CAPABILITIES[0];
  const progressPercent = useMemo(() => {
    if (CAPABILITIES.length <= 1) return 100;
    return Math.round((activeIndex / (CAPABILITIES.length - 1)) * 100);
  }, [activeIndex]);

  return (
    <section ref={sectionRef} id="capabilities" className="cap-flow-section">
      <div className="pad cap-flow-header">
        <div className="rv">
          <div className="m" style={{ marginBottom: 18 }}>
            002 &nbsp;Capabilities
          </div>
          <h2 className="d" style={{ fontSize: "clamp(48px,8vw,120px)" }}>
            What we
            <br />
            build
          </h2>
        </div>

        <div className="cap-flow-hud">
          <div className="cap-hud-status">
            <span className="m cap-hud-index">
              <i />
              {activeCapability.index} / 0{CAPABILITIES.length}
            </span>
            <span className="d cap-hud-title">{activeCapability.title}</span>
          </div>
          <div className="cap-hud-bar" aria-hidden="true">
            <span style={{ width: `${Math.max(12, progressPercent)}%` }} />
          </div>
          <div
            className="cap-scrubber"
            role="tablist"
            aria-label="Jump to capability"
          >
            {CAPABILITIES.map((cap, idx) => {
              const isCurrent = idx === activeIndex;
              const isReached = idx <= reachedIndex;
              return (
                <button
                  key={cap.index}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`${cap.index} ${cap.title}`}
                  className={`cap-scrub-btn${isCurrent ? " is-active" : ""}${
                    isReached ? " is-reached" : ""
                  }`}
                  onClick={() => jumpToCapability(idx, true)}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {cap.index}
                </button>
              );
            })}
          </div>
          <div className="m cap-hud-hint">
            Scroll the path &nbsp;/&nbsp; Click a step
          </div>
        </div>
      </div>

      <div ref={trackRef} className={`cap-track${isMobile ? " is-mobile" : ""}`}>
        <svg
          className="cap-svg"
          width={measured?.width ?? "100%"}
          height={measured?.height ?? "100%"}
          viewBox={
            measured ? `0 0 ${measured.width} ${measured.height}` : undefined
          }
          fill="none"
          aria-hidden="true"
        >
          {/* Hidden geometry reference path */}
          <path ref={measurePathRef} d={measured?.d ?? ""} stroke="none" />

          {measured && (
            <>
              <defs>
                <mask id={maskId}>
                  <path
                    ref={maskStrokeRef}
                    d={measured.d}
                    stroke="#fff"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={measured.totalLength}
                    strokeDashoffset={measured.totalLength}
                  />
                </mask>
              </defs>

              {/* Base dashed guide track */}
              <path
                d={measured.d}
                stroke="#111110"
                strokeOpacity="0.14"
                strokeWidth="2"
                strokeDasharray="6 8"
                strokeLinecap="round"
              />

              {/* Subtle glowing halo along active path */}
              <path
                ref={flowStrokeRef}
                className="cap-energy-flow"
                d={measured.d}
                stroke="#e2c48d"
                strokeOpacity="0.65"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={measured.totalLength}
                strokeDashoffset={measured.totalLength}
                style={{ filter: "blur(5px)" }}
              />

              {/* Dark ink scroll-progress path */}
              <path
                ref={activeStrokeRef}
                d={measured.d}
                stroke="#111110"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={measured.totalLength}
                strokeDashoffset={measured.totalLength}
              />

              {/* Champagne gold highlight core */}
              <path
                ref={goldStrokeRef}
                d={measured.d}
                stroke="#e2c48d"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={measured.totalLength}
                strokeDashoffset={measured.totalLength}
              />

              {/* Continuous flowing dashes masked to the drawn path */}
              <path
                className="cap-stream"
                d={measured.d}
                stroke="#111110"
                strokeOpacity="0.7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="8 20"
                mask={`url(#${maskId})`}
              />

              {/* Animated traveler orb riding along the path */}
              <g ref={orbRef} className="cap-orb">
                <circle r="18" fill="#e2c48d" fillOpacity="0.28" />
                <circle
                  r="9"
                  fill="#e2c48d"
                  stroke="#111110"
                  strokeWidth="2.5"
                />
                <circle r="3" fill="#111110" />
              </g>
            </>
          )}
        </svg>

        <ol className="cap-nodes">
          {CAPABILITIES.map((cap, idx) => {
            const side = idx % 2 === 0 ? "left" : "right";
            const isActive = idx === activeIndex;
            const isSelected = idx === selectedIndex;
            const isReached = idx <= reachedIndex;

            return (
              <li
                key={cap.index}
                className={`cap-step cap-step--${side}${
                  isReached ? " is-reached" : ""
                }${isActive ? " is-active" : ""}${
                  isSelected ? " is-selected" : ""
                }`}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="cap-pin-col">
                  <button
                    ref={(el) => {
                      pinRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-label={`Focus step ${cap.index}: ${cap.title}`}
                    aria-current={isActive ? "step" : undefined}
                    className="cap-pin"
                    onClick={() =>
                      setSelectedIndex((prev) => (prev === idx ? null : idx))
                    }
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                  >
                    <span>{cap.index}</span>
                  </button>
                </div>

                <button
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  className="cap-card"
                  onClick={() =>
                    setSelectedIndex((prev) => (prev === idx ? null : idx))
                  }
                  onFocus={() => setHoveredIndex(idx)}
                  onBlur={() => setHoveredIndex(null)}
                >
                  <div className="cap-card-top">
                    <span className="m cap-card-idx">
                      Stage {cap.index} / 0{CAPABILITIES.length}
                    </span>
                    <span className="cap-card-dot" aria-hidden="true" />
                  </div>
                  <span className="d cap-card-title">{cap.title}</span>
                  <p className="cap-card-desc">{cap.description}</p>
                  <div className="cap-card-foot">
                    <span className="m">
                      {isSelected ? "Locked on path" : "Tap to trace"}
                    </span>
                    <span className="arr" aria-hidden="true">
                      &rarr;
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="pad cap-flow-controls">
        <button
          type="button"
          className="cap-nav-btn"
          disabled={activeIndex === 0}
          onClick={() => jumpToCapability(activeIndex - 1, true)}
        >
          <span>&larr;</span> Prev step
        </button>
        <div className="m">
          {selectedIndex !== null ? (
            <button
              type="button"
              className="cap-reset-btn"
              onClick={() => setSelectedIndex(null)}
            >
              Resume scroll tracking
            </button>
          ) : (
            <span>Following scroll</span>
          )}
        </div>
        <button
          type="button"
          className="cap-nav-btn"
          disabled={activeIndex === CAPABILITIES.length - 1}
          onClick={() => jumpToCapability(activeIndex + 1, true)}
        >
          Next step <span>&rarr;</span>
        </button>
      </div>
    </section>
  );
}
