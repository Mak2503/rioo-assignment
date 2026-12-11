"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import WorkRing from "./work-ring";
import "./showcase.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Showcase({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const [ringVisible, setRingVisible] = useState(false);

  useGSAP(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const orb = orbRef.current;
    const headline = stage?.querySelector<HTMLElement>(".hero-title");
    if (!track || !stage || !orb || !headline) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pose = { growth: 0 };
    let visible = false;
    let height = stage.clientHeight;
    let orbSize = parseFloat(getComputedStyle(orb).width);
    let domeSize = Math.max(stage.clientWidth * 0.835, height * 0.96);
    let domeTop = height * (stage.clientWidth <= 640 ? 0.28 : 0.215);
    let headlineBottom = headline.offsetTop + headline.offsetHeight;

    function draw() {
      if (!orb || !headline || !height || !orbSize) return;

      const growth = reducedMotion.matches
        ? Number(pose.growth === 1)
        : pose.growth;

      const startTop = height - orbSize * 0.48;
      const top = startTop + (domeTop - startTop) * growth;
      const diameter = orbSize + (domeSize - orbSize) * growth;
      const center = top + diameter / 2;

      orb.style.translate = `-50% ${center - height - orbSize / 2}px`;
      orb.style.scale = `${diameter / orbSize}`;
      orb.style.setProperty("--orb-glow", `${Math.max(0, (growth - 0.14) / 0.86)}`);
      orb.style.setProperty("--orb-glow-y", `${Math.max(4, ((height * 0.471 - top) / diameter) * 100)}%`);

      const overlap = Math.max(0, headlineBottom - top);
      const covered = overlap / Math.max(1, headlineBottom - domeTop);
      headline.style.opacity = (1 - Math.min(1, covered)).toFixed(4);
    }

    const growth = gsap.to(pose, {
      growth: 1,
      ease: "sine.inOut",
      paused: true,
      onUpdate: draw,
    });

    function syncRing({ progress }: ScrollTrigger) {
      const nextVisible = progress === 1;
      if (nextVisible === visible) return;
      visible = nextVisible;
      setRingVisible(visible);
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: () => `top ${getComputedStyle(stage).top}`,
      end: () => `+=${stage.clientHeight * 0.85}`,
      animation: growth,
      scrub: true,
      onUpdate: syncRing,
      onRefresh(self) {
        height = stage.clientHeight;
        orbSize = parseFloat(getComputedStyle(orb).width);
        domeSize = Math.max(stage.clientWidth * 0.835, height * 0.96);
        domeTop = height * (stage.clientWidth <= 640 ? 0.28 : 0.215);
        headlineBottom = headline.offsetTop + headline.offsetHeight;
        draw();
        syncRing(self);
      },
    });

    const resize = new ResizeObserver(() => trigger.refresh());
    resize.observe(stage);
    resize.observe(headline);
    reducedMotion.addEventListener("change", draw);

    return () => {
      reducedMotion.removeEventListener("change", draw);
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
          <WorkRing visible={ringVisible} />
        </div>

        <p className="hero-pill">
          We create across{" "}
          <Link href="/work" prefetch={false} className="hero-industries">
            <span>industries</span><sup aria-hidden="true">^</sup>
          </Link>{" "}
          in every form<sup aria-hidden="true">^</sup>
        </p>
      </div>
    </div>
  );
}
