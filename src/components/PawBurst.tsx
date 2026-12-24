"use client";

import { useEffect } from "react";

/** A cat paw, flattened into one path for cheap cloning. */
const PAW =
  "M12 12.6c-3.2 0-6 2.9-6 5.6 0 1.9 1.4 2.9 3 2.9 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-1 3-2.9 0-2.7-2.8-5.6-6-5.6ZM4.6 7.4c1.1-.4 2.5.6 3 2.2s.1 3.1-1 3.5-2.5-.6-3-2.2-.1-3.1 1-3.5Zm4.4-4.8c1.2-.2 2.3 1 2.5 2.8s-.6 3.3-1.8 3.4-2.3-1-2.5-2.8.6-3.3 1.8-3.4Zm6 0c1.2.1 2 1.6 1.8 3.4s-1.3 3-2.5 2.8-2-1.6-1.8-3.4 1.3-3 2.5-2.8Zm4.4 4.8c1.1.4 1.5 2 1 3.5s-1.9 2.6-3 2.2-1.5-2-1-3.5 1.9-2.6 3-2.2Z";

/**
 * A small reward for a deliberate click: paw prints burst from any
 * `[data-burst]` element and tumble away. One delegated listener, prints
 * built on the fly and removed when their animation ends, so nothing lingers.
 */
export function PawBurst({ count = 9, colours }: { count?: number; colours: string[] }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = (e.target as Element | null)?.closest?.("[data-burst]");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      // Keyboard activation has no pointer position; burst from the centre.
      const x = e.detail === 0 ? rect.left + rect.width / 2 : e.clientX;
      const y = e.detail === 0 ? rect.top + rect.height / 2 : e.clientY;

      for (let i = 0; i < count; i++) {
        const angle = (-90 + (i / (count - 1) - 0.5) * 150 + (Math.random() - 0.5) * 18) * (Math.PI / 180);
        const dist = 70 + Math.random() * 70;
        const size = 14 + Math.random() * 10;
        const spin = (Math.random() - 0.5) * 120;
        const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        el.setAttribute("viewBox", "0 0 24 24");
        el.setAttribute("aria-hidden", "true");
        el.innerHTML = `<path d="${PAW}"/>`;
        Object.assign(el.style, {
          position: "fixed",
          left: `${x - size / 2}px`,
          top: `${y - size / 2}px`,
          width: `${size}px`,
          height: `${size}px`,
          fill: colours[i % colours.length],
          pointerEvents: "none",
          zIndex: "100",
        });
        document.body.appendChild(el);

        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        el.animate(
          [
            { transform: "translate(0, 0) scale(0.2) rotate(0deg)", opacity: 1 },
            { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) scale(1) rotate(${spin * 0.6}deg)`, opacity: 1, offset: 0.55 },
            // A little gravity at the end, as they fade.
            { transform: `translate(${dx}px, ${dy + 36}px) scale(0.85) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: 900 + Math.random() * 300, easing: "cubic-bezier(0.16, 1, 0.3, 1)", delay: i * 12 },
        ).finished.finally(() => el.remove());
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [count, colours]);

  return null;
}
