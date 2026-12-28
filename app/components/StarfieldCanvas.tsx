"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const STAR_VERTEX_SHADER = `
attribute float aSeed;
attribute float aSize;
uniform float uTime, uPixel;
varying float vA;
varying float vC;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPixel * (10.0 / -mv.z);
  vA = 0.45 + 0.55 * sin(uTime * (.5 + aSeed) + aSeed * 60.);
  vC = step(.8, fract(aSeed * 9.1));
}`;

const STAR_FRAGMENT_SHADER = `
precision mediump float;
varying float vA;
varying float vC;
void main() {
  float d = length(gl_PointCoord - .5);
  if (d > .5) discard;
  vec3 c = mix(vec3(.93, .92, .88), vec3(.89, .77, .55), vC);
  gl_FragColor = vec4(c, clamp(vA, 0.15, 1.) * smoothstep(.5, .1, d));
}`;

export function StarfieldCanvas() {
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
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = renderer.domElement;
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 10;

    const count = window.innerWidth < 700 ? 500 : 1500;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = -Math.random() * 22 + 3;
      seeds[i] = Math.random();
      sizes[i] = 1 + Math.random() * 2.2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixel: { value: renderer.getPixelRatio() },
      },
    });

    const group = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    group.add(points);
    scene.add(group);

    let visible = false;
    let rotX = 0;
    let rotY = 0;
    let pointerX = -9;
    let pointerY = -9;

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!visible) return;

      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = ((pointerX - rect.left) / rect.width - 0.5) * 2;
      const ny = -((pointerY - rect.top) / rect.height - 0.5) * 2;
      rotY += (nx * 0.08 - rotY) * 0.04;
      rotX += (-ny * 0.05 - rotX) * 0.04;
      group.rotation.y = rotY + (reducedMotion ? 0 : (now / 1000) * 0.01);
      group.rotation.x = rotX;
      material.uniforms.uTime.value = reducedMotion ? 0 : now / 1000;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-stars
      style={{ position: "absolute", inset: 0 }}
    />
  );
}
