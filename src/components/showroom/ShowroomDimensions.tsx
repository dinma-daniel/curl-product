"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MEASURES, PART_MEASURE } from "@/data/measures";
import { HERO } from "@/data/product";
import type { DimensionControls } from "@/lib/catTreeScene";
import d from "./ShowroomDimensions.module.css";

type Unit = "cm" | "in";

const toUnit = (cm: number, unit: Unit) =>
  unit === "cm" ? String(Math.round(cm)) : String(Math.round((cm / 2.54) * 10) / 10);

/** Fill a measure's `{cm}` slots, then name the unit once after the last. */
function valueText(value: string, unit: Unit) {
  const last = value.lastIndexOf("}");
  return (value.slice(0, last + 1) + ` ${unit}` + value.slice(last + 1)).replace(/\{(\d+)\}/g, (_, n) =>
    toUnit(Number(n), unit),
  );
}

const SLOTS = [0, 1, 2];

/**
 * The dimensions, measured on the live model. Picking a row (or tapping that
 * part of the tree) moves the camera there and draws its dimension lines. Left
 * alone it walks through all six; the active row's fill is the clock, and a
 * choice made by hand holds for longer before the walk resumes.
 */
export function ShowroomDimensions({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const controls = useRef<DimensionControls | null>(null);
  const hover = useRef(0);

  // `turn` restarts the fill even when the same row is picked again.
  const [pick, setPick] = useState({ index: 0, turn: 0, held: false });
  const [unit, setUnit] = useState<Unit>("cm");
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  const choose = useCallback((index: number) => {
    setPick((p) => ({ index, turn: p.turn + 1, held: true }));
  }, []);
  const hold = () => setPick((p) => ({ ...p, turn: p.turn + 1, held: true }));

  // Load the model a screen early; run the walk only while it can be seen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const early = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    early.observe(el);
    view.observe(el);
    return () => {
      early.disconnect();
      view.disconnect();
      window.clearTimeout(hover.current);
    };
  }, []);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;
    (async () => {
      try {
        const { createStage, attachDimensions } = await import("@/lib/catTreeScene");
        if (cancelled || !hostRef.current) return;
        const stage = await createStage(hostRef.current);
        if (cancelled) {
          stage.dispose();
          return;
        }
        const c = attachDimensions(stage, {
          slots: SLOTS.map((i) => ({ path: paths.current[i]!, label: labels.current[i]! })),
          onPick: (part) => choose(MEASURES.findIndex((m) => m.id === PART_MEASURE[part])),
        });
        controls.current = c;
        teardown = () => {
          c.detach();
          stage.dispose();
        };
        setReady(true);
      } catch (err) {
        console.error("Dimensions model failed to start; keeping the poster.", err);
      }
    })();
    return () => {
      cancelled = true;
      controls.current = null;
      teardown?.();
    };
  }, [near, choose]);

  // `seen` is here so the lines draw themselves as the section arrives.
  useEffect(() => {
    if (ready && seen) controls.current?.show(MEASURES[pick.index]);
  }, [ready, seen, pick.index]);

  useEffect(() => {
    controls.current?.setFormat((cm) => `${toUnit(cm, unit)} ${unit}`);
  }, [ready, unit]);

  return (
    <div ref={rootRef} className={d.explorer}>
      <div className={d.side}>
        {children}

        <div className={d.listHead}>
          <h3 className={d.listTitle}>Dimensions</h3>
          <div className={d.units} role="group" aria-label="Units" data-unit={unit}>
            {(["cm", "in"] as const).map((u) => (
              <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}>
                {u}
              </button>
            ))}
          </div>
        </div>

        <ul className={d.list}>
          {MEASURES.map((m, i) => {
            const on = i === pick.index;
            return (
              <li key={m.id} className={d.row} data-on={on ? "" : undefined}>
                <button
                  type="button"
                  className={d.rowBtn}
                  aria-pressed={on}
                  onClick={() => choose(i)}
                  // A short pause, so crossing the list does not swing the camera about.
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || on) return;
                    window.clearTimeout(hover.current);
                    hover.current = window.setTimeout(() => choose(i), 140);
                  }}
                  onPointerLeave={() => window.clearTimeout(hover.current)}
                >
                  <span className={d.rowTop}>
                    <span className={d.rowLabel}>{m.label}</span>
                    <span className={d.rowValue}>{valueText(m.value, unit)}</span>
                  </span>
                  <span className={d.rowNote}>
                    <span>{m.note}</span>
                  </span>
                </button>
                {on && (
                  <span
                    key={pick.turn}
                    className={d.fill}
                    aria-hidden="true"
                    style={
                      {
                        "--hold": pick.held ? "12s" : "5s",
                        animationPlayState: ready && seen ? "running" : "paused",
                      } as CSSProperties
                    }
                    onAnimationEnd={() =>
                      setPick((p) => ({ index: (p.index + 1) % MEASURES.length, turn: p.turn + 1, held: false }))
                    }
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className={d.stage} data-ready={ready ? "" : undefined}>
        <Image src={HERO.poster} alt="" fill sizes="(max-width: 860px) 100vw, 60vw" className={d.poster} />
        <div
          ref={hostRef}
          className={d.canvas}
          role="img"
          tabIndex={0}
          aria-label={`3D model of the cat tree, measuring: ${MEASURES[pick.index].label}. Use the left and right arrow keys to turn it.`}
          onPointerDown={hold}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            controls.current?.rotateBy(e.key === "ArrowLeft" ? -Math.PI / 8 : Math.PI / 8);
            hold();
          }}
        />
        <svg className={d.lines} aria-hidden="true">
          {SLOTS.map((i) => (
            <path key={i} ref={(el) => void (paths.current[i] = el)} />
          ))}
        </svg>
        <div className={d.labels} aria-hidden="true">
          {SLOTS.map((i) => (
            <span key={i} ref={(el) => void (labels.current[i] = el)} />
          ))}
        </div>
        <p className={d.hint}>
          <span>Drag to turn. Tap a part to measure it.</span>
          <span>
            Floor squares are {toUnit(10, unit)} {unit}
          </span>
        </p>
      </div>
    </div>
  );
}
