"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type CSSProperties, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import "./work-ring.css";

// Stills from the three featured films on rioo.co.in.
const cards = [
  { client: "AbhiBus", image: "abhibus-evening" },
  { client: "Groww", image: "groww-stocks" },
  { client: "Total Environment", image: "total-environment-architecture" },
  { client: "AbhiBus", image: "abhibus-journey" },
  { client: "Groww", image: "groww-ipos" },
  { client: "Total Environment", image: "total-environment-terrace" },
  { client: "AbhiBus", image: "abhibus-conductor" },
  { client: "Total Environment", image: "total-environment-kitchen" },
  { client: "Groww", image: "groww-market" },
  { client: "Total Environment", image: "total-environment-interior" },
];

const ease = gsap.parseEase("sine.inOut");
const fullTurn = Math.PI * 2;
const rotationSpeed = 0.16;
const cardSpacing = fullTurn / cards.length;
const stripCount = 9;
const stripAngle = (cardSpacing - 0.037) / stripCount;
// Place every facet on the same circle so the card follows the ring's curve.
const strips = Array.from({ length: stripCount }, (_, index) => {
  const angle = (index + 0.5 - stripCount / 2) * stripAngle;
  return {
    backgroundPosition: `center, calc(var(--segment-width) * ${-index}) center`,
    transform: `rotateY(${angle}rad) translateZ(var(--segment-radius)) translate(-50%, -50%)`,
  };
});

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

export type WorkRingHandle = { setPresence: (presence: number) => void };

export default function WorkRing({ ref }: { ref: Ref<WorkRingHandle> }) {
  const ringRef = useRef<HTMLElement>(null);
  const playback = useRef({ presence: 0, paused: false });
  const syncPlaybackRef = useRef<(() => void) | null>(null);
  const updatePresenceRef = useRef<(() => void) | null>(null);
  const [paused, setPaused] = useState(false);

  useImperativeHandle(ref, () => ({
    setPresence(presence) {
      if (playback.current.presence === presence) return;
      playback.current.presence = presence;
      updatePresenceRef.current?.();
    },
  }), []);

  useGSAP(() => {
    const ring = ringRef.current;
    if (!ring) return;

    const elements = Array.from(ring.querySelectorAll<HTMLElement>(".work-card"));
    const toggle = ring.querySelector<HTMLButtonElement>(".work-ring-toggle");
    if (!toggle) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = { rotation: 0 };
    let inViewport = true;
    let width = ring.clientWidth;
    let height = ring.clientHeight;
    let lastSettle = -1;

    const setProjection = (settle: number) => {
      if (lastSettle === settle) return;
      lastSettle = settle;
      const narrow = width <= 640;
      const fullRadius = width * (narrow ? 0.42 : 0.38);
      const scale = 0.24 + settle * 0.76;
      const radius = fullRadius * scale;
      const camera = radius * 7.5;
      const tilt = -21 + settle * 10.2;
      const centerY = height * (0.49 + settle * 0.075);
      const idealHeight = narrow ? Math.max(56, fullRadius * 0.34) : fullRadius * 0.278;
      const fullCardHeight = Math.min(idealHeight, height * 0.2);
      const cardHeight = fullCardHeight * scale;
      const thickness = Math.min(6, Math.max(2.5, fullCardHeight * 0.037)) * scale;
      const segmentWidth = 2 * radius * Math.sin(stripAngle / 2);

      ring.style.setProperty("--ring-center-y", `${centerY}px`);
      ring.style.setProperty("--ring-camera", `${camera}px`);
      ring.style.setProperty("--ring-tilt", `${tilt}deg`);
      ring.style.setProperty("--panel-height", `${cardHeight}px`);
      ring.style.setProperty("--panel-depth", `${thickness}px`);
      ring.style.setProperty("--segment-width", `${segmentWidth}px`);
      ring.style.setProperty("--segment-radius", `${radius * Math.cos(stripAngle / 2)}px`);
      ring.style.setProperty("--panel-width", `${segmentWidth * stripCount}px`);
    };

    const paint = () => {
      const { presence } = playback.current;
      const settle = ease(presence);
      const spin = -2.2 * (1 - settle) + motion.rotation;
      setProjection(settle);

      elements.forEach((card, index) => {
        const angle = spin + index * cardSpacing;
        const depth = Math.cos(angle);
        const rear = depth < 0;
        const clarity = clamp((presence - 0.07 + depth * 0.11) / 0.78);
        const reveal = ease(rear ? clamp(presence / 0.75) : clamp((presence - 0.04) / 0.85));

        card.style.transform = `perspective(var(--ring-camera)) rotateX(var(--ring-tilt)) rotateY(${angle}rad)`;
        // Back cards pass behind the dome. Front cards pass in front of it.
        card.style.zIndex = `${rear ? 1 + Math.round((1 + depth) * 8) : 20 + Math.round(depth * 80)}`;
        card.style.setProperty("--panel-opacity", `${reveal}`);
        card.style.setProperty("--panel-filter", clarity === 1 ? "none" : `grayscale(${1 - clarity}) blur(${(1 - clarity) * 2.5}px)`);
        card.style.setProperty("--rear-visibility", rear ? `${clamp(1 + depth / 0.56)}` : "1");
        card.dataset.rear = `${rear}`;
      });
    };

    const orbit = gsap.to(motion, {
      rotation: fullTurn,
      duration: fullTurn / rotationSpeed,
      repeat: -1,
      ease: "none",
      paused: true,
      onUpdate: paint,
    });

    function syncPlayback() {
      const { presence, paused } = playback.current;
      orbit.paused(presence === 0 || paused || !inViewport || document.hidden || reducedMotion.matches);
    }

    const updatePresence = () => {
      const { presence } = playback.current;
      const toggleOpacity = clamp((presence - 0.78) / 0.22);
      ring.inert = presence === 0;
      toggle.style.opacity = `${toggleOpacity}`;
      toggle.style.visibility = toggleOpacity > 0 ? "visible" : "hidden";
      paint();
      syncPlayback();
    };

    const resize = new ResizeObserver(() => {
      width = ring.clientWidth;
      height = ring.clientHeight;
      lastSettle = -1;
      paint();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      syncPlayback();
    });

    syncPlaybackRef.current = syncPlayback;
    updatePresenceRef.current = updatePresence;
    resize.observe(ring);
    intersection.observe(ring);
    reducedMotion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    updatePresence();

    return () => {
      syncPlaybackRef.current = null;
      updatePresenceRef.current = null;
      resize.disconnect();
      intersection.disconnect();
      reducedMotion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, { scope: ringRef });

  useEffect(() => {
    playback.current.paused = paused;
    syncPlaybackRef.current?.();
  }, [paused]);

  return (
    <section
      ref={ringRef}
      className="work-ring"
      aria-label="Featured work"
      inert
    >
      {cards.map(({ client, image }) => (
        <figure
          key={image}
          className="work-card"
          style={{ "--card-image": `url("/work/${image}.webp")` } as CSSProperties}
        >
          {strips.map((strip, index) => (
            <span
              key={strip.transform}
              className="work-card-facet"
              aria-hidden="true"
              style={{ transform: strip.transform }}
            >
              <span className="work-card-strip" style={{ backgroundPosition: strip.backgroundPosition }} />
              {(index === 0 || index === strips.length - 1) && <span className="work-card-end" />}
            </span>
          ))}
          <figcaption>{client}</figcaption>
        </figure>
      ))}

      <button
        type="button"
        className="work-ring-toggle"
        aria-label="Pause card rotation"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        <span aria-hidden="true" />
      </button>
    </section>
  );
}
