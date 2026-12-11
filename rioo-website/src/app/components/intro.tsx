"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import SiteHeader, { endFrameLogo } from "./site-header";
import "./intro.css";

function waitAtMost<T>(work: Promise<T>, milliseconds: number) {
  let timeout: number;
  const deadline = new Promise<undefined>((resolve) => {
    timeout = window.setTimeout(resolve, milliseconds, undefined);
  });
  return Promise.race([work, deadline]).finally(() => window.clearTimeout(timeout));
}

function getLogoPlacement(video: HTMLVideoElement, logoSlot: HTMLElement) {
  const viewport = video.getBoundingClientRect();
  const slot = logoSlot.getBoundingClientRect();
  const fittedScale = Math.min(
    viewport.width / video.videoWidth,
    viewport.height / video.videoHeight,
  );
  const frameLeft =
    viewport.left + (viewport.width - video.videoWidth * fittedScale) / 2;
  const frameTop =
    viewport.top + (viewport.height - video.videoHeight * fittedScale) / 2;
  const x = frameLeft + endFrameLogo.left * fittedScale - slot.left;
  const y = frameTop + endFrameLogo.top * fittedScale - slot.top;
  const width = endFrameLogo.width * fittedScale;

  return { x, y, width, headerScale: slot.width / width };
}

export default function Intro({ children }: { children: ReactNode }) {
  const [showVideo, setShowVideo] = useState(true);
  const [introActive, setIntroActive] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const logoSlotRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const logoImageRef = useRef<HTMLImageElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const logoSlot = logoSlotRef.current;
    const logo = logoRef.current;
    const logoImage = logoImageRef.current;
    const menuButton = menuButtonRef.current;
    const nav = navRef.current;
    if (!video || !logoSlot || !logo || !logoImage || !menuButton || !nav) return;

    let started = false;
    let disposed = false;
    let playbackTimeout: number | undefined;
    let endTimeout: number | undefined;
    const animations: Animation[] = [];

    function animate(
      element: Element,
      keyframes: PropertyIndexedKeyframes,
      options: KeyframeAnimationOptions & { duration: number },
    ) {
      const animation = element.animate(keyframes, { fill: "forwards", ...options });
      animations.push(animation);
      // Keep the handoff moving if the browser never settles the animation promise.
      const finished = waitAtMost(
        animation.finished,
        options.duration + (options.delay ?? 0) + 150,
      ).then(() => {
        if (!disposed && animation.playState !== "finished") animation.finish();
      });
      return { animation, finished };
    }

    function finish() {
      setShowVideo(false);
      setIntroActive(false);
    }

    const reveal = async (playedToEnd: boolean) => {
      if (started || disposed) return;
      started = true;
      window.clearTimeout(playbackTimeout);
      window.clearTimeout(endTimeout);

      if (!playedToEnd) {
        finish();
        return;
      }

      try {
        if (!logoImage.complete) await waitAtMost(logoImage.decode(), 400);
        if (disposed || !logoImage.complete || !logoImage.naturalWidth) return;

        const { x, y, width, headerScale } = getLogoPlacement(video, logoSlot);
        const startPosition = `translate(${x}px, ${y}px) scale(1)`;
        // Render the logo at the end-frame size before shrinking it to the header.
        logo.style.width = `${width}px`;
        logo.style.transform = startPosition;
        await animate(logo, { opacity: [0, 1] }, { duration: 110 }).finished;
        if (disposed) return;

        setShowVideo(false);
        const logoMove = animate(
          logo,
          { transform: [startPosition, `translate(0px, 0px) scale(${headerScale})`] },
          { duration: 950, delay: 240, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
        );
        await logoMove.finished;
        if (disposed) return;
        logo.style.removeProperty("width");
        logo.style.removeProperty("transform");
        logoMove.animation.cancel();

        const visibleNav = menuButton.getClientRects().length
          ? [menuButton]
          : Array.from(nav.children);
        await Promise.all(
          visibleNav.map((item, index) =>
            animate(item, {
              opacity: [0, 1],
              transform: ["translateY(-8px)", "translateY(0)"],
            }, {
              duration: 360,
              delay: index * 75,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "both",
            }).finished,
          ),
        );
      } finally {
        if (!disposed) {
          logo.style.removeProperty("width");
          logo.style.removeProperty("transform");
          finish();
        }
      }
    };

    const onEnded = () => void reveal(true).catch(() => {});
    const onError = () => void reveal(false);
    const onPlaybackUpdate = () => {
      if (started) return;

      const nearEnd =
        !video.seeking &&
        Number.isFinite(video.duration) &&
        video.duration > 0 &&
        video.currentTime >= video.duration - 0.2;

      if (video.ended || (nearEnd && video.paused)) {
        onEnded();
        return;
      }

      // The last frame can already be visible when the ended event is delayed.
      if (nearEnd) {
        endTimeout ??= window.setTimeout(onEnded, 400);
      } else {
        window.clearTimeout(endTimeout);
        endTimeout = undefined;
      }

      window.clearTimeout(playbackTimeout);
      playbackTimeout = window.setTimeout(onError, 8000);
    };

    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);
    video.addEventListener("timeupdate", onPlaybackUpdate);
    video.addEventListener("pause", onPlaybackUpdate);
    onPlaybackUpdate();

    // Set the live property before requesting playback, including on mobile Safari.
    video.muted = true;
    if (video.error) onError();
    else if (!started) void video.play().catch(onError);

    return () => {
      disposed = true;
      window.clearTimeout(playbackTimeout);
      window.clearTimeout(endTimeout);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
      video.removeEventListener("timeupdate", onPlaybackUpdate);
      video.removeEventListener("pause", onPlaybackUpdate);
      for (const animation of animations) animation.cancel();
    };
  }, []);

  return (
    <div className="rioo-site" data-intro={introActive ? "" : undefined}>
      {showVideo && (
        <video
          ref={videoRef}
          className="intro-video"
          src="/videos/riov-1.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      )}

      <SiteHeader
        introActive={introActive}
        refs={{ logoSlotRef, logoRef, logoImageRef, menuButtonRef, navRef }}
      />

      <div className="site-content" inert={introActive}>
        {children}
      </div>
    </div>
  );
}
