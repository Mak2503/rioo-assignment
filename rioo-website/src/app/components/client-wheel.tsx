"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./client-wheel.css";

gsap.registerPlugin(ScrollTrigger);

type Client = {
  name: string;
  logo: string;
  href: string;
  description: string;
};

function wrap(index: number, count: number) {
  return ((index % count) + count) % count;
}

function wheelOffset(index: number, position: number, count: number) {
  return wrap(index - position + count / 2, count) - count / 2;
}

const clientAngle = 0.18;

function labelStyle(offset: number): CSSProperties {
  const angle = offset * clientAngle;
  const onCurve = Math.abs(angle) <= 1.25;
  return {
    top: `calc(var(--wheel-apex) + 100% * var(--wheel-rise) * ${Math.sin(angle)})`,
    transform: `translate(calc(var(--wheel-depth) * ${Math.cos(angle) - 1}), -50%) rotate(${angle}rad)`,
    opacity: onCurve ? Math.exp(-Math.abs(offset) * 0.24) : 0,
    pointerEvents: onCurve ? "auto" : "none",
  };
}

export default function ClientWheel({ clients }: { clients: Client[] }) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const count = clients.length;

  useEffect(() => {
    const wheel = wheelRef.current;
    const layout = wheel?.parentElement;
    const heading = layout?.querySelector("h2");
    const stage = layout?.parentElement;
    const section = stage?.closest("section");
    if (!wheel || !layout || !heading || !stage || !section) return;

    const buttons = Array.from(wheel.querySelectorAll("button"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pose = { position: 0 };
    let renderedProgress = 1;
    let entranceOffset = 0;
    let exitProgress = 0;
    let tween: gsap.core.Tween | undefined;
    let wheelTimeout: number | undefined;
    let lastWheelTime = 0;
    let wheelVelocity = 0;
    let target = 0;
    let suppressClick = false;
    let drag: {
      pointer: number;
      start: number;
      position: number;
      pixelsPerItem: number;
      lastY: number;
      lastTime: number;
      velocity: number;
      moved: boolean;
    } | undefined;

    function draw() {
      const turningOut = exitProgress > 0 && count > 1 && !wheel?.matches(":has(:focus-visible)");
      const exitOffset = turningOut ? count * 0.4 * exitProgress : 0;
      buttons.forEach((button, index) => {
        const offset = wheelOffset(index, pose.position + entranceOffset + exitOffset, count);
        Object.assign(button.style, labelStyle(offset));
      });
    }

    function stop() {
      tween?.kill();
      window.clearTimeout(wheelTimeout);
    }

    function snap(position: number) {
      showWheel();
      stop();
      target = Math.round(position);

      function select() {
        const index = wrap(target, count);
        pose.position = target = index;
        draw();
        setSelected(index);
        if (wheel?.contains(document.activeElement)) {
          buttons[index].focus({ preventScroll: true });
        }
      }

      const distance = Math.abs(target - pose.position);
      if (reducedMotion.matches || distance < 0.001) {
        select();
        return;
      }

      tween = gsap.to(pose, {
        position: target,
        duration: Math.min(0.64, 0.23 + distance * 0.08),
        ease: "power3.out",
        onUpdate: draw,
        onComplete: select,
      });
    }

    function projectedPosition(velocity: number) {
      const travel = gsap.utils.clamp(-3, 3, velocity * 125);
      return pose.position + (reducedMotion.matches ? 0 : travel);
    }

    const onWheel = (event: WheelEvent) => {
      if (renderedProgress < 1 || exitProgress > 0 || count < 2 || drag || event.ctrlKey || !event.deltaY) return;
      // Let the page scroll into the section before the wheel handles the gesture.
      if (section.getBoundingClientRect().top > 1) return;
      event.preventDefault();
      stop();

      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      const movement = event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? Math.sign(event.deltaY) * 3
        : gsap.utils.clamp(-3, 3, event.deltaY * unit / 96);
      const elapsed = event.timeStamp - lastWheelTime;
      wheelVelocity = elapsed < 90
        ? gsap.utils.interpolate(wheelVelocity, movement / Math.max(12, elapsed), 0.35)
        : 0;
      lastWheelTime = event.timeStamp;
      pose.position += movement;
      target = Math.round(pose.position);
      draw();

      wheelTimeout = window.setTimeout(() => snap(projectedPosition(wheelVelocity)), 95);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (count < 2 || drag || event.button !== 0) return;
      if ((renderedProgress < 1 || exitProgress > 0) && event.pointerType === "touch") return;
      showWheel();
      stop();
      suppressClick = false;
      (event.target as HTMLElement).setPointerCapture(event.pointerId);
      const rise = Number(getComputedStyle(wheel).getPropertyValue("--wheel-rise"));
      drag = {
        pointer: event.pointerId,
        start: event.clientY,
        position: pose.position,
        pixelsPerItem: Math.max(24, wheel.clientHeight * rise * Math.sin(clientAngle)),
        lastY: event.clientY,
        lastTime: event.timeStamp,
        velocity: 0,
        moved: false,
      };
    };

    function onPointerMove(event: PointerEvent) {
      if (drag?.pointer !== event.pointerId) return;
      const distance = drag.start - event.clientY;
      if (!drag.moved && Math.abs(distance) < 5) return;

      drag.moved = true;
      wheel?.setAttribute("data-dragging", "");
      const step = (drag.lastY - event.clientY) / drag.pixelsPerItem;
      drag.velocity = step / Math.max(12, event.timeStamp - drag.lastTime);
      drag.lastTime = event.timeStamp;
      drag.lastY = event.clientY;
      pose.position = drag.position + distance / drag.pixelsPerItem;
      draw();
    }

    function endDrag(event: PointerEvent) {
      if (drag?.pointer !== event.pointerId) return;
      const flicked = event.type === "pointerup" && event.timeStamp - drag.lastTime < 85;
      suppressClick = drag.moved;
      const velocity = drag.moved && flicked ? drag.velocity : 0;
      drag = undefined;
      wheel?.removeAttribute("data-dragging");
      snap(projectedPosition(velocity));
    }

    function onClick(event: MouseEvent) {
      if (event.detail && suppressClick) {
        suppressClick = false;
        return;
      }
      const button = (event.target as HTMLElement).closest("button");
      const index = button ? buttons.indexOf(button) : -1;
      if (index >= 0) snap(pose.position + wheelOffset(index, pose.position, count));
    }

    function onKeyDown(event: KeyboardEvent) {
      const directions: Record<string, number> = {
        ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1,
      };
      const direction = directions[event.key];
      if (!direction && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();

      if (direction) {
        snap(target + direction);
      } else {
        const index = event.key === "Home" ? 0 : count - 1;
        snap(pose.position + wheelOffset(index, pose.position, count));
      }
    }

    const revealThreshold = 0.5;
    const revealTargets = section.querySelectorAll(".client-logos, .client-descriptions");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        target.setAttribute("data-client-entrance", intersectionRatio >= revealThreshold ? "revealed" : "pending");
      }
    }, { threshold: revealThreshold });

    for (const target of revealTargets) {
      target.setAttribute("data-client-entrance", "pending");
      observer.observe(target);
    }

    function showWheel() {
      drawEntrance(1);
      if (exitProgress > 0) draw();
    }

    function drawEntrance(progress: number) {
      if (progress === renderedProgress) return;
      renderedProgress = progress;

      const wheelProgress = Math.max(0, (progress - 0.1) / 0.9);
      const headingTravel = 1 - (1 - progress) ** 2;
      const wheelTravel = 1 - (1 - wheelProgress) ** 2;
      layout?.toggleAttribute("data-wheel-entering", progress < 1);
      layout?.style.setProperty("--clients-heading-progress", `${headingTravel}`);
      layout?.style.setProperty("--client-wheel-progress", `${wheelTravel}`);
      // Rotate around the current selection without changing it as the page scrolls.
      entranceOffset = count > 1 ? -count * (1 - wheelTravel) : 0;
      draw();
    }

    const measureStage = () => {
      const height = stage.getBoundingClientRect().height;
      section.style.setProperty("--clients-stage-height", `${height}px`);
      return height;
    };

    const updateEntrance = ({ progress }: ScrollTrigger) => drawEntrance(reducedMotion.matches ? 1 : progress);
    const entrance = ScrollTrigger.create({
      trigger: section,
      // Measure from the track so refreshing while the stage is sticky keeps the same thresholds.
      start: () => `top+=${layout.offsetTop + heading.offsetTop} bottom`,
      end: () => `clamp(top+=${measureStage()} bottom)`,
      onUpdate: updateEntrance,
      onRefresh: updateEntrance,
    });

    function updateExit({ progress }: ScrollTrigger) {
      const nextProgress = reducedMotion.matches ? 0 : progress;
      if (nextProgress === exitProgress) return;
      exitProgress = nextProgress;
      layout?.toggleAttribute("data-wheel-exiting", exitProgress > 0);
      layout?.style.setProperty("--clients-opacity", `${1 - exitProgress ** 1.25}`);
      draw();
    }

    const exit = ScrollTrigger.create({
      trigger: section,
      start: "bottom bottom",
      end: "bottom 56%",
      onUpdate: updateExit,
      onRefresh: updateExit,
    });
    const onMotionPreferenceChange = () => {
      updateEntrance(entrance);
      updateExit(exit);
    };
    const resize = new ResizeObserver(() => ScrollTrigger.refresh());
    resize.observe(stage);
    reducedMotion.addEventListener("change", onMotionPreferenceChange);
    wheel.addEventListener("focusin", showWheel);
    wheel.addEventListener("wheel", onWheel, { passive: false });
    wheel.addEventListener("pointerdown", onPointerDown);
    wheel.addEventListener("pointermove", onPointerMove);
    wheel.addEventListener("pointerup", endDrag);
    wheel.addEventListener("pointercancel", endDrag);
    wheel.addEventListener("lostpointercapture", endDrag);
    wheel.addEventListener("click", onClick);
    wheel.addEventListener("keydown", onKeyDown);

    return () => {
      stop();
      entrance.kill();
      exit.kill();
      resize.disconnect();
      observer.disconnect();
      section.style.removeProperty("--clients-stage-height");
      layout.removeAttribute("data-wheel-entering");
      layout.removeAttribute("data-wheel-exiting");
      layout.style.removeProperty("--clients-heading-progress");
      layout.style.removeProperty("--client-wheel-progress");
      layout.style.removeProperty("--clients-opacity");
      for (const target of revealTargets) target.removeAttribute("data-client-entrance");
      reducedMotion.removeEventListener("change", onMotionPreferenceChange);
      wheel.removeEventListener("focusin", showWheel);
      wheel.removeEventListener("wheel", onWheel);
      wheel.removeEventListener("pointerdown", onPointerDown);
      wheel.removeEventListener("pointermove", onPointerMove);
      wheel.removeEventListener("pointerup", endDrag);
      wheel.removeEventListener("pointercancel", endDrag);
      wheel.removeEventListener("lostpointercapture", endDrag);
      wheel.removeEventListener("click", onClick);
      wheel.removeEventListener("keydown", onKeyDown);
    };
  }, [count]);

  return (
    <section className="clients" id="clients" aria-labelledby="clients-title">
      <div className="clients-stage">
        <div className="clients-layout">
          <h2 id="clients-title">Clients</h2>

          <div className="client-wheel" role="group" aria-label="Choose a client" ref={wheelRef}>
            {clients.map(({ name }, index) => (
              <button
                className="client-wheel-name"
                data-long={name.length > 15 || undefined}
                key={name}
                type="button"
                aria-pressed={index === selected}
                tabIndex={index === selected ? 0 : -1}
                style={labelStyle(wheelOffset(index, 0, count))}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="client-logos" aria-hidden="true">
            {clients.map(({ name, logo }, index) => (
              <div className="client-logo client-layer" key={name} data-active={index === selected} data-logo={logo}>
                <Image src={`/clients/${logo}`} alt="" fill sizes="(max-width: 760px) 32vw, min(12vw, 24dvh, 280px)" />
              </div>
            ))}
          </div>

          <div className="client-descriptions">
            {clients.map(({ name, href, description }, index) => (
              <p className="client-description client-layer" key={name} data-active={index === selected} inert={index !== selected}>
                <a href={href}>{name}</a> {description}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
