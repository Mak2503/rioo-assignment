"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type ReactNode, useRef } from "react";
import WorkRing, { type WorkRingHandle } from "./work-ring";
import "./showcase.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ease = gsap.parseEase("sine.inOut");
const clampProgress = gsap.utils.clamp(0, 1);
const orbGrowthEnd = 0.47;
const ringEntryEnd = 0.68;
const exitStart = 0.75;
const exitEnd = 0.98;

export default function Showcase({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<WorkRingHandle>(null);

  useGSAP(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const orb = orbRef.current;
    const headline = stage?.querySelector<HTMLElement>(".hero-title");
    if (!track || !stage || !orb || !headline) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let height = 0;
    let orbSize = 0;
    let domeSize = 0;
    let domeTop = 0;
    let fullOrbSize = 0;
    let headlineBottom = 0;

    function draw({ progress }: ScrollTrigger) {
      if (!orb || !headline || !height || !orbSize) return;

      const growthProgress = clampProgress(progress / orbGrowthEnd);
      const entryProgress = clampProgress((progress - orbGrowthEnd) / (ringEntryEnd - orbGrowthEnd));
      const exitProgress = clampProgress((progress - exitStart) / (exitEnd - exitStart));
      const instant = reducedMotion.matches;
      const growth = instant ? Number(growthProgress === 1) : ease(growthProgress);
      const exit = instant ? Number(exitProgress === 1) : ease(exitProgress);

      const startTop = height - orbSize * 0.48;
      const growthTop = gsap.utils.interpolate(startTop, domeTop, growth);
      const growthSize = gsap.utils.interpolate(orbSize, domeSize, growth);
      const fullOrbTop = height * 0.48 - fullOrbSize / 2;
      const top = gsap.utils.interpolate(growthTop, fullOrbTop, exit);
      const diameter = gsap.utils.interpolate(growthSize, fullOrbSize, exit);
      const center = top + diameter / 2;

      orb.style.translate = `-50% ${center - height - orbSize / 2}px`;
      orb.style.scale = `${diameter / orbSize}`;
      orb.style.setProperty("--orb-glow", `${Math.max(0, (growth - 0.14) / 0.86)}`);
      orb.style.setProperty("--orb-glow-y", `${Math.max(4, ((height * 0.471 - top) / diameter) * 100)}%`);

      const overlap = Math.max(0, headlineBottom - growthTop);
      const covered = overlap / Math.max(1, headlineBottom - domeTop);
      headline.style.opacity = (1 - Math.min(1, covered)).toFixed(4);

      const presence = instant ? Number(growthProgress === 1 && exit === 0) : entryProgress * (1 - exitProgress);
      ringRef.current?.setPresence(presence);
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: () => `top ${getComputedStyle(stage).top}`,
      end: "bottom bottom",
      onUpdate: draw,
      onRefresh(self) {
        const width = stage.clientWidth;
        height = stage.clientHeight;
        orbSize = parseFloat(getComputedStyle(orb).width);
        domeSize = Math.max(width * 0.835, height * 0.96);
        domeTop = height * (width <= 640 ? 0.28 : 0.215);
        fullOrbSize = Math.min(width * 0.9, height * 0.72);
        headlineBottom = headline.offsetTop + headline.offsetHeight;
        draw(self);
      },
    });

    const resize = new ResizeObserver(() => trigger.refresh());
    resize.observe(stage);
    resize.observe(headline);
    const redraw = () => draw(trigger);
    reducedMotion.addEventListener("change", redraw);

    return () => {
      reducedMotion.removeEventListener("change", redraw);
      resize.disconnect();
      orb.style.removeProperty("translate");
      orb.style.removeProperty("scale");
      orb.style.removeProperty("--orb-glow");
      orb.style.removeProperty("--orb-glow-y");
      headline.style.removeProperty("opacity");
    };
  }, { scope: trackRef });

  return (
    <div className="showcase" ref={trackRef}>
      <div className="showcase-stage" ref={stageRef}>
        {children}

        <div className="showcase-visual">
          <div className="hero-orb" ref={orbRef} aria-hidden="true" />
          <WorkRing ref={ringRef} />
        </div>
      </div>
    </div>
  );
}
