"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = `
attribute vec3 aStart;
attribute vec3 aTarget;
attribute float aSeed;
attribute float aSize;
uniform float uTime, uForm, uDisperse, uPixel;
uniform vec2 uMouse;
varying float vSeed;
varying float vA;
void main() {
  float p = clamp(uForm * 1.7 - aSeed * 0.7, 0.0, 1.0);
  p = p * p * (3.0 - 2.0 * p);
  vec3 pos = mix(aStart, aTarget, p);
  pos += vec3(sin(uTime * .7 + aSeed * 40.), cos(uTime * .6 + aSeed * 23.), sin(uTime * .5 + aSeed * 31.)) * (0.02 + 0.1 * (1.0 - p));
  vec2 d = pos.xy - uMouse;
  float l = length(d);
  float f = smoothstep(1.0, 0.0, l) * p;
  pos.xy += normalize(d + vec2(1e-4)) * f * 0.58;
  pos.z += f * 0.6;
  pos = mix(pos, aStart * 1.3 + vec3(0., uDisperse * 2., 0.), uDisperse);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPixel * (10.0 / -mv.z);
  vSeed = aSeed;
  vA = 0.3 + 0.7 * p;
}`;

const FRAGMENT_SHADER = `
precision mediump float;
varying float vSeed;
varying float vA;
void main() {
  float d = length(gl_PointCoord - .5);
  if (d > .5) discard;
  vec3 base = vec3(.93, .92, .88);
  vec3 acc = vec3(.89, .77, .55);
  vec3 c = mix(base, acc, step(.93, fract(vSeed * 13.7)));
  gl_FragColor = vec4(c, vA * smoothstep(.5, .2, d));
}`;

const FOV = 45;
const CAM_Z = 10;
const HALF_HEIGHT = Math.tan((FOV * Math.PI) / 360) * CAM_Z;

function getArchivoFontFamily(): string {
  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue("--font-archivo")
    .trim();
  return value || 'Archivo, "Arial Black", Arial, sans-serif';
}

function sampleTextTargets(
  text: string,
  aspect: number,
  maxPoints: number,
  fontFamily: string,
  stackLines: boolean
): Float32Array {
  const width = 1000;
  const height = Math.max(300, Math.round(width / aspect));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Float32Array(0);

  const upper = text.toUpperCase();
  const lines = stackLines || aspect < 0.9 ? upper.split(" ") : [upper];
  const makeFont = (size: number) =>
    `800 ${size}px ${fontFamily}, "Arial Black", Arial, sans-serif`;

  const lineRatio = lines.length > 1 ? 0.9 : 0.95;
  const widthFill = stackLines ? 0.9 : 0.86;
  const heightFill = stackLines ? 0.52 : 0.6;

  ctx.font = makeFont(400);
  const maxWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const fontSize = Math.min(
    400 * ((width * widthFill) / (maxWidth || 1)),
    (height * heightFill) / (lines.length * lineRatio)
  );

  ctx.font = makeFont(fontSize);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";

  const lineHeight = fontSize * lineRatio;
  const centerY = stackLines ? height * 0.455 : height / 2;
  lines.forEach((line, index) => {
    ctx.fillText(
      line,
      width / 2,
      centerY + (index - (lines.length - 1) / 2) * lineHeight
    );
  });

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const coords: number[] = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (pixels[(y * width + x) * 4 + 3] > 128) {
        coords.push(x, y);
      }
    }
  }

  const total = coords.length / 2;
  const count = Math.min(total, maxPoints);
  const targets = new Float32Array(count * 3);
  const indices = new Uint32Array(total);
  for (let i = 0; i < total; i++) indices[i] = i;

  for (let i = 0; i < count; i++) {
    const swapIndex = i + Math.floor(Math.random() * (total - i));
    const tmp = indices[i];
    indices[i] = indices[swapIndex];
    indices[swapIndex] = tmp;

    const picked = indices[i];
    targets[i * 3] = (coords[picked * 2] / width - 0.5) * 2 * HALF_HEIGHT * aspect;
    targets[i * 3 + 1] = -(coords[picked * 2 + 1] / height - 0.5) * 2 * HALF_HEIGHT;
    targets[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
  }

  return targets;
}

interface ParticleTextCanvasProps {
  text: string;
  disperse?: boolean;
  stackLines?: boolean;
}

export function ParticleTextCanvas({
  text,
  disperse = false,
  stackLines = false,
}: ParticleTextCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    } catch {
      container.classList.add("nofx");
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    const canvas = renderer.domElement;
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.z = CAM_Z;

    const group = new THREE.Group();
    scene.add(group);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uForm: { value: reducedMotion ? 1 : 0 },
        uDisperse: { value: 0 },
        uPixel: { value: renderer.getPixelRatio() },
        uMouse: { value: [9, 9] },
      },
    });

    let points: THREE.Points | null = null;
    let disposed = false;
    let visible = false;
    let form = reducedMotion ? 1 : 0;
    let mouseWorldX = 9;
    let mouseWorldY = 9;
    let rotX = 0;
    let rotY = 0;
    let pointerX = -9;
    let pointerY = -9;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
    };
    const onPointerLeaveWindow = () => {
      pointerX = -9999;
      pointerY = -9999;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeaveWindow);

    const buildParticles = async () => {
      const fontFamily = getArchivoFontFamily();
      try {
        await document.fonts.load(`800 100px ${fontFamily}`);
      } catch {
        // Fallback font will be used if font loading API rejects
      }
      if (disposed) return;

      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const aspect = width / height;
      const maxPoints =
        width < 700 ? (stackLines ? 8500 : 6500) : stackLines ? 20000 : 15000;
      const targets = sampleTextTargets(
        text,
        aspect,
        maxPoints,
        fontFamily,
        stackLines
      );
      const count = targets.length / 3;

      const starts = new Float32Array(count * 3);
      const seeds = new Float32Array(count);
      const sizes = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = 5 + Math.random() * 7;
        starts[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.3;
        starts[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        starts[i * 3 + 2] = radius * Math.cos(phi) - 4;
        seeds[i] = Math.random();
        sizes[i] = 2.1 + Math.random() * 1.6;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(count * 3), 3)
      );
      geometry.setAttribute("aTarget", new THREE.BufferAttribute(targets, 3));
      geometry.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
      geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

      if (points) {
        group.remove(points);
        points.geometry.dispose();
      }
      points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      group.add(points);
    };

    void buildParticles();

    let resizeTimeout: number | undefined;
    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        void buildParticles();
      }, 200);
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries[0]?.isIntersecting ?? false;
        if (isIntersecting && !visible && !reducedMotion) {
          form = 0;
        }
        visible = isIntersecting;
      },
      { threshold: 0.15 }
    );
    intersectionObserver.observe(container);

    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!visible) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      form = Math.min(1, form + dt / 2.4);

      const nx = ((pointerX - rect.left) / rect.width - 0.5) * 2;
      const ny = -((pointerY - rect.top) / rect.height - 0.5) * 2;
      const targetWorldX = nx * HALF_HEIGHT * (rect.width / rect.height);
      const targetWorldY = ny * HALF_HEIGHT;

      mouseWorldX += (targetWorldX - mouseWorldX) * 0.18;
      mouseWorldY += (targetWorldY - mouseWorldY) * 0.18;

      const inside = Math.abs(nx) < 1.3 && Math.abs(ny) < 1.3;
      rotY += ((inside ? nx : 0) * 0.12 - rotY) * 0.05;
      rotX += ((inside ? -ny : 0) * 0.07 - rotX) * 0.05;
      group.rotation.y = rotY;
      group.rotation.x = rotX;

      material.uniforms.uTime.value = reducedMotion ? 0 : now / 1000;
      material.uniforms.uForm.value = form;
      material.uniforms.uMouse.value = inside
        ? [mouseWorldX, mouseWorldY]
        : [99, 99];
      material.uniforms.uDisperse.value = disperse
        ? Math.min(1, Math.max(0, -rect.top / (rect.height * 0.75)))
        : 0;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimeout);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeaveWindow);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (points) {
        group.remove(points);
        points.geometry.dispose();
      }
      material.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [text, disperse, stackLines]);

  return (
    <div
      ref={containerRef}
      className="fx"
      data-fx
      data-text={text}
      data-disperse={disperse ? "1" : undefined}
    />
  );
}
