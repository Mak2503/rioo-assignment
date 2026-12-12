export const navigationEntranceKeyframes = {
  opacity: [0, 1],
  transform: ["translateY(-8px)", "translateY(0)"],
};

export function navigationEntranceOptions(index: number): KeyframeAnimationOptions & { duration: number } {
  return {
    duration: 360,
    delay: index * 75,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    fill: "both",
  };
}
