import type { MouseEvent } from "react";

/**
 * Props for links that open a demo from its ball: the next page grows out of the point
 * that was clicked. Browsers without view transitions simply navigate.
 */
export const ballTransition = {
  viewTransition: true,
  onClickCapture: (event: MouseEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const keyboard = event.detail === 0;
    const x = keyboard ? box.left + box.width / 2 : event.clientX;
    const y = keyboard ? box.top + box.height / 2 : event.clientY;
    document.documentElement.style.setProperty("--from-x", `${x}px`);
    document.documentElement.style.setProperty("--from-y", `${y}px`);
  },
} as const;
