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
const orbGrowthEnd = 0.63;
const ringEntryEnd = 0.9;

export default function Showcase({ children }: { children: ReactNode }) {
  const showcaseRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<WorkRingHandle>(null);

  useGSAP(() => {
    const showcase = showcaseRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const orb = orbRef.current;
    const headline = stage?.querySelector<HTMLElement>(".hero-title");
    if (!showcase || !track || !stage || !orb || !headline) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let height = 0;
    let orbSize = 0;
    let domeSize = 0;
    let domeTop = 0;
    let headlineBottom = 0;
    let pinnedDistance = 0;
    let revealEnd = 0;
    let shrinkStart = 0;

    const measure = () => {
      const width = stage.clientWidth;
      height = stage.clientHeight;
      orbSize = parseFloat(getComputedStyle(orb).width);
      domeSize = Math.max(width * 0.835, height * 0.96);
      domeTop = height * (width <= 640 ? 0.28 : 0.215);
      headlineBottom = headline.offsetTop + headline.offsetHeight;
      pinnedDistance = track.clientHeight - height;
      // Give the part of the orb below the sticky stage room before Clients.
      const overhang = Math.max(0, domeTop + domeSize - height);
      showcase.style.setProperty("--orb-overhang", `${overhang}px`);
      revealEnd = pinnedDistance + overhang;
      // After the stage unpins, its sticky inset and the orb's midpoint scroll past the viewport top.
      shrinkStart = pinnedDistance + parseFloat(getComputedStyle(stage).top) + domeTop + domeSize / 2;
    };

    const draw = ({ progress, start, end }: ScrollTrigger) => {
      if (!height || !orbSize || !pinnedDistance) return;

      const distance = progress * (end - start);
      const growthEnd = pinnedDistance * orbGrowthEnd;
      const entryEnd = pinnedDistance * ringEntryEnd;
      const fadeStart = Math.max(entryEnd, Math.min(pinnedDistance, revealEnd - height * 0.55));
      const growthProgress = clampProgress(distance / growthEnd);
      const entryProgress = clampProgress((distance - growthEnd) / (entryEnd - growthEnd));
      const exitProgress = clampProgress((distance - fadeStart) / (revealEnd - fadeStart));
      const instant = reducedMotion.matches;
      const growth = instant ? Number(growthProgress === 1) : ease(growthProgress);
      const shrink = instant ? 0 : ease(clampProgress((distance - shrinkStart) / (domeSize / 2)));

      const startTop = height - orbSize * 0.48;
      const grownDiameter = gsap.utils.interpolate(orbSize, domeSize, growth);
      const center = gsap.utils.interpolate(startTop, domeTop, growth) + grownDiameter / 2;
      const diameter = gsap.utils.interpolate(grownDiameter, orbSize, shrink);
      const top = center - diameter / 2;

      orb.style.translate = `-50% ${center - height - orbSize / 2}px`;
      orb.style.scale = `${diameter / orbSize}`;
      orb.style.setProperty("--orb-glow", `${Math.max(0, (growth - 0.14) / 0.86)}`);
      orb.style.setProperty("--orb-glow-y", `${Math.max(4, ((height * 0.471 - top) / diameter) * 100)}%`);

      const overlap = Math.max(0, headlineBottom - top);
      const covered = overlap / Math.max(1, headlineBottom - domeTop);
      headline.style.opacity = (1 - Math.min(1, covered)).toFixed(4);

      const presence = instant ? Number(growthProgress === 1 && distance < pinnedDistance) : entryProgress * (1 - exitProgress);
      ringRef.current?.setPresence(presence);
    };

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: () => `top ${getComputedStyle(stage).top}`,
      end: () => `+=${shrinkStart + domeSize / 2}`,
      onUpdate: draw,
      onRefreshInit: measure,
      onRefresh: draw,
    });

    const refresh = () => trigger.refresh();
    const resize = new ResizeObserver(refresh);
    resize.observe(stage);
    resize.observe(headline);
    reducedMotion.addEventListener("change", refresh);

    return () => {
      reducedMotion.removeEventListener("change", refresh);
      resize.disconnect();
      showcase.style.removeProperty("--orb-overhang");
      orb.style.removeProperty("translate");
      orb.style.removeProperty("scale");
      orb.style.removeProperty("--orb-glow");
      orb.style.removeProperty("--orb-glow-y");
      headline.style.removeProperty("opacity");
    };
  }, { scope: showcaseRef });

  return (
    <div className="showcase" ref={showcaseRef}>
      <div className="showcase-track" ref={trackRef}>
        <div className="showcase-stage" ref={stageRef}>
          {children}

          <div className="showcase-visual">
            <div className="hero-orb" ref={orbRef} aria-hidden="true" />
            <WorkRing ref={ringRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
