"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * React warns about useLayoutEffect during the server render; the attribute has
 * to land before the browser paints, so use the layout effect on the client and
 * the plain one on the server, where it does nothing either way.
 */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

interface RevealProps {
  children: ReactNode;
  /** How much of the element must be on screen before it plays. */
  amount?: number;
  /** Play every time it comes back into view rather than once. */
  repeat?: boolean;
}

/**
 * Marks a subtree as revealed once it scrolls into view: descendants carrying
 * `.pu-reveal` fade and rise in, staggered by their own --pu-delay.
 *
 * The hidden state itself comes from [data-motion] on the document, set before
 * the first paint by the root layout; this component only decides when each
 * group has arrived.
 *
 * The wrapper is `display: contents`, so it adds no box and cannot disturb the
 * grid or flex layout it sits inside — it exists only to carry the attribute
 * the theme's selectors hang off. That also means it has no geometry of its
 * own, so the observer watches its first child element.
 */
export function Reveal({ children, amount = 0.15, repeat = false }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useBeforePaint(() => {
    const wrapper = ref.current;
    const target = wrapper?.firstElementChild;
    if (!wrapper || !target) return;

    // Tells the layout's safety timeout that React is alive, so it leaves the
    // reveals armed.
    document.documentElement.dataset.hydrated = "1";
    wrapper.dataset.reveal = "out";

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          wrapper.dataset.reveal = "in";
          if (!repeat) io.disconnect();
        } else if (repeat) {
          wrapper.dataset.reveal = "out";
        }
      },
      { threshold: amount, rootMargin: "0px 0px -8% 0px" },
    );

    io.observe(target);
    return () => io.disconnect();
  }, [amount, repeat]);

  return (
    <div ref={ref} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
