"use client";

import { useEffect } from "react";

interface MagneticFieldProps {
  /** Share of the pointer's offset from centre the element follows. */
  strength?: number;
  /** Furthest the element may travel, in px. */
  max?: number;
}

/**
 * Makes every `[data-magnetic]` element on the page lean toward the mouse
 * while it is over it, and settle back when it leaves. One delegated listener
 * serves them all, so a Server Component only has to add the attribute.
 *
 * It writes --mx / --my; the theme applies them through the `translate`
 * property, which composes with — rather than replaces — any hover `transform`
 * the element already has.
 */
export function MagneticField({ strength = 0.28, max = 10 }: MagneticFieldProps) {
  useEffect(() => {
    // The offset applied to each element, so its resting centre can be
    // recovered from a rect that already includes the pull.
    const offsets = new WeakMap<HTMLElement, { x: number; y: number }>();
    let current: HTMLElement | null = null;
    let last: PointerEvent | null = null;
    let frame = 0;

    const set = (el: HTMLElement, x: number, y: number) => {
      offsets.set(el, { x, y });
      el.style.setProperty("--mx", `${x.toFixed(2)}px`);
      el.style.setProperty("--my", `${y.toFixed(2)}px`);
    };

    const release = () => {
      if (current) set(current, 0, 0);
      current = null;
    };

    const update = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const target = (e.target as Element | null)?.closest?.<HTMLElement>("[data-magnetic]") ?? null;
      if (current && current !== target) release();
      if (!target) return;
      current = target;
      const rect = target.getBoundingClientRect();
      const prev = offsets.get(target) ?? { x: 0, y: 0 };
      const cx = rect.left - prev.x + rect.width / 2;
      const cy = rect.top - prev.y + rect.height / 2;
      const clamp = (v: number) => Math.max(-max, Math.min(max, v));
      set(target, clamp((e.clientX - cx) * strength), clamp((e.clientY - cy) * strength));
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    };

    const onLeave = () => {
      last = null;
      release();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onLeave, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onLeave);
    };
  }, [strength, max]);

  return null;
}
