import { useEffect } from "react";

const pageScrollSpeed = 1 / 3;

function hasOwnScroll(target: EventTarget | null, touch: boolean) {
  if (!(target instanceof Element)) return false;
  if (target.closest("input, textarea, select, [contenteditable]")) return true;

  for (let element: Element | null = target; element && element !== document.body; element = element.parentElement) {
    const canOverflow = element.scrollHeight > element.clientHeight;
    if (!touch && !canOverflow) continue;

    const style = getComputedStyle(element);
    if (touch && style.touchAction === "none") return true;
    if (canOverflow && /^(auto|scroll)$/.test(style.overflowY)) return true;
  }

  return false;
}

export function usePageScrollSpeed(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let frame = 0;
    let pending = 0;
    let gesture: { x: number; y: number; scrolling: boolean } | undefined;

    function scrollPage(distance: number) {
      pending += distance * pageScrollSpeed;
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        // Carry fractional trackpad and touch deltas into the next frame.
        const pixels = Math.trunc(pending);
        pending -= pixels;
        if (pixels) window.scrollBy({ top: pixels, behavior: "instant" });
      });
    }

    function onWheel(event: WheelEvent) {
      // The carousel's wheel listener gets the gesture before the page listener.
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || hasOwnScroll(event.target, false)) return;

      const mode = event.deltaMode;
      const unit = mode === WheelEvent.DOM_DELTA_LINE
        ? parseFloat(getComputedStyle(document.body).lineHeight) || 24
        : mode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      event.preventDefault();
      scrollPage(event.deltaY * unit);
    }

    function endTouch() {
      gesture = undefined;
    }

    function onTouchStart(event: TouchEvent) {
      endTouch();
      if (event.touches.length !== 1 || (window.visualViewport?.scale ?? 1) > 1.01) return;
      if (hasOwnScroll(event.target, true)) return;

      const { clientX, clientY } = event.touches[0];
      gesture = { x: clientX, y: clientY, scrolling: false };
    }

    function onTouchMove(event: TouchEvent) {
      if (!gesture) return;
      if (event.touches.length !== 1 || event.defaultPrevented || !event.cancelable) {
        endTouch();
        return;
      }

      const { clientX, clientY } = event.touches[0];
      const distance = gesture.y - clientY;
      if (!gesture.scrolling) {
        const horizontal = Math.abs(gesture.x - clientX);
        if (Math.max(horizontal, Math.abs(distance)) < 4) return;

        if (horizontal > Math.abs(distance) || (distance < 0 && window.scrollY <= 0)) {
          endTouch();
          return;
        }
        gesture.scrolling = true;
      }

      event.preventDefault();
      scrollPage(distance);
      gesture.y = clientY;
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", endTouch);
    window.addEventListener("touchcancel", endTouch);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", endTouch);
      window.removeEventListener("touchcancel", endTouch);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);
}
