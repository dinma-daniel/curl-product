"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { HERO } from "@/data/product";
import type { ShowroomControls } from "@/lib/catTreeScene";
import { ArrowDown, ArrowUpRight } from "./ShowroomNav";
import { formatPrice, useShowroom } from "./ShowroomStore";
import { PRICE, PRODUCT_NAME } from "@/data/product";
import s from "./showroom.module.css";

/** The five chapters the pinned hero scrolls through. */
const CHAPTERS = [
  {
    tab: "Identity",
    ghost: PRODUCT_NAME.toUpperCase(),
    eyebrow: `${PRODUCT_NAME} cat tree`,
    title: "Furniture that cats climb.",
    lede: "One bent-ash curve, a hand-wrapped sisal post and two upholstered platforms.",
    tags: ["150 × 55 × 131 cm", "Four parts"],
  },
  {
    tab: "Form",
    ghost: "CURVE",
    eyebrow: "Form",
    title: "One curve. No corners.",
    lede: "Floor, back and roof in a single sweep of bent wood, with the grain following it round.",
    tags: ["Bent-wood den", "Slatted front"],
  },
  {
    tab: "Sisal",
    ghost: "SISAL",
    eyebrow: "Material",
    title: "Built to be scratched.",
    lede: "Three-strand natural sisal, wound by hand around an 11 cm post that runs the full height.",
    tags: ["8.5 mm rope", "95 cm of wrap"],
  },
  {
    tab: "Comfort",
    ghost: "NAP",
    eyebrow: "Comfort",
    title: "Made for napping.",
    lede: "Crowned cushions in a heathered weave, seamed into quarters so they sit soft and stay square.",
    tags: ["Three heights", "Covers unzip"],
  },
  {
    tab: "Signature",
    ghost: "LOOKOUT",
    eyebrow: "Signature",
    title: "Never hidden away.",
    lede: "Built from the moves of a mid-century side table, so it can stand in the living room.",
    tags: ["Splayed legs", "12 cm clearance"],
  },
];

const STEP = Math.PI / 4;

/**
 * The pinned opening. The section is five screens tall and its stage sticks;
 * scroll position picks the chapter and turns the model. Progress is written
 * to a CSS variable every frame (for the tab fills and ghost-word drift) and
 * only the chapter index goes through React, so nothing re-renders per frame.
 */
export function ShowroomHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const controls = useRef<ShowroomControls | null>(null);
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);
  const { qty } = useShowroom();

  // Scroll progress → CSS var + chapter index.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = sectionRef.current;
      if (!el) return;
      const p = progressOf(el);
      el.style.setProperty("--p", p.toFixed(4));
      setChapter(Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The live model. If WebGL or the download fails, the poster stays.
  useEffect(() => {
    let cancelled = false;
    let teardown: (() => void) | undefined;
    (async () => {
      try {
        const { createStage, attachShowroom } = await import("@/lib/catTreeScene");
        if (cancelled || !hostRef.current) return;
        const stage = await createStage(hostRef.current);
        if (cancelled) {
          stage.dispose();
          return;
        }
        const c = attachShowroom(stage, {
          progress: () => (sectionRef.current ? progressOf(sectionRef.current) : 0),
        });
        controls.current = c;
        teardown = () => {
          c.detach();
          stage.dispose();
        };
        setReady(true);
      } catch (err) {
        console.error("Showroom model failed to start; keeping the poster.", err);
      }
    })();
    return () => {
      cancelled = true;
      controls.current = null;
      teardown?.();
    };
  }, []);

  /** Tabs jump to the middle of their chapter's stretch of scroll. */
  const goTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + travel * ((i + 0.35) / CHAPTERS.length), behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} id="idea" className={s.hero} aria-label="The idea">
      <div className={s.heroSticky}>
        <div className={s.heroMeta}>
          <span>Cat furniture / bent wood + sisal</span>
          <span>No. 01 / Studio edition</span>
        </div>

        {/* The big faint word behind everything, one per chapter. */}
        <div className={s.ghostWrap} aria-hidden="true">
          {CHAPTERS.map((c, i) => (
            <span key={c.ghost} className={s.ghost} data-on={i === chapter ? "" : undefined}>
              {c.ghost}
            </span>
          ))}
        </div>

        <div className={s.heroStage} data-ready={ready ? "" : undefined}>
          <Image src={HERO.poster} alt="" fill preload sizes="60vw" className={s.heroPoster} />
          <div
            ref={hostRef}
            className={s.heroCanvas}
            role="img"
            tabIndex={0}
            aria-label="3D model of the cat tree. Drag sideways, or use the left and right arrow keys, to turn it."
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") controls.current?.rotateBy(-STEP / 2);
              else if (e.key === "ArrowRight") controls.current?.rotateBy(STEP / 2);
              else if (e.key === "Home") controls.current?.reset();
              else return;
              e.preventDefault();
            }}
          />
          <div className={s.glow} aria-hidden="true" />
        </div>

        <div className={s.chapters}>
          {CHAPTERS.map((c, i) => {
            const on = i === chapter;
            return (
              <div key={c.tab} className={s.chapter} data-on={on ? "" : undefined} aria-hidden={!on}>
                <p className={s.dotEyebrow}>{c.eyebrow}</p>
                {/* Only the first chapter is the page's h1; the rest are its
                    continuation, so they are paragraphs styled to match. */}
                {(() => {
                  const Tag = i === 0 ? "h1" : "p";
                  return (
                    <Tag className={s.heroTitle}>
                      {c.title.split(" ").map((w, wi) => (
                        <Fragment key={wi}>
                          {wi > 0 && " "}
                          <span className={s.heroWordMask}>
                            <span className={s.heroWord} style={{ "--d": `${wi * 55}ms` } as CSSProperties}>
                              {w}
                            </span>
                          </span>
                        </Fragment>
                      ))}
                    </Tag>
                  );
                })()}
                <p className={s.heroLede}>{c.lede}</p>
                <p className={s.heroTags}>
                  {c.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </p>
                <div className={s.heroActions}>
                  <a href="#finishes" className={s.btnPrimary} tabIndex={on ? 0 : -1} data-magnetic>
                    Choose your finish <ArrowUpRight />
                  </a>
                  <a href="#design" className={s.btnText} tabIndex={on ? 0 : -1}>
                    Explore the design <ArrowDown />
                  </a>
                </div>
                <p className={s.heroPrice}>
                  <strong>{formatPrice(PRICE.amount * qty)} {PRICE.currency}</strong>
                  <span>Launch price · preview</span>
                </p>
              </div>
            );
          })}
        </div>

        <div className={s.heroFoot}>
          <div className={s.tabsHead}>
            <span className={s.eyebrow}>Explore the object</span>
            <div className={s.rotate} role="group" aria-label="Turn the model">
              <button type="button" aria-label="Turn left" onClick={() => controls.current?.rotateBy(-STEP)}>
                <RotateIcon flip />
              </button>
              <button type="button" onClick={() => controls.current?.reset()}>
                Reset
              </button>
              <button type="button" aria-label="Turn right" onClick={() => controls.current?.rotateBy(STEP)}>
                <RotateIcon />
              </button>
            </div>
          </div>
          <ol className={s.tabs}>
            {CHAPTERS.map((c, i) => (
              <li key={c.tab} style={{ "--i": i } as CSSProperties}>
                <button
                  type="button"
                  className={s.tab}
                  data-on={i === chapter ? "" : undefined}
                  aria-current={i === chapter ? "step" : undefined}
                  onClick={() => goTo(i)}
                >
                  <span className={s.tabNum}>{String(i + 1).padStart(2, "0")}</span>
                  {c.tab}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function progressOf(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const travel = rect.height - window.innerHeight;
  return travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
}

function RotateIcon({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className={s.icon}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v2.8h-2.8" />
    </svg>
  );
}
