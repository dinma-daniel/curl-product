"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { COLOURWAYS, PRICE, PRODUCT_NAME } from "@/data/product";
import { Reveal } from "@/components/Reveal";
import { SplitWords } from "@/components/SplitWords";
import { ArrowRight, ArrowUpRight, BagIcon } from "./ShowroomNav";
import { formatPrice, useShowroom } from "./ShowroomStore";
import s from "./showroom.module.css";

const FINISH_NOTES: Record<string, string> = {
  "charcoal-taupe": "Charcoal top platform and deck, with a taupe middle step: the two-tone original.",
  charcoal: "All three cushions in charcoal heathered weave. The quietest in a dark room.",
  taupe: "All three cushions in warm taupe, closest in tone to the bent wood.",
};

const swatchStyle = (sw: readonly [string, string]) =>
  ({ "--a": sw[0], "--b": sw[1] }) as CSSProperties;

/** "Make it yours": finish cards, quantity, price and the (preview) bag. */
export function ShowroomFinishes() {
  const { finish, setFinish, qty, setQty, addToBag, toast } = useShowroom();

  return (
    <section id="finishes" className={`${s.dark} ${s.finishes}`} aria-labelledby="finishes-heading">
      <Reveal>
        <div className={s.finishCopy}>
          <p className={`${s.eyebrow} ${s.accent} pu-reveal`}>03 / Make it yours</p>
          <h2 id="finishes-heading" className={s.h2Dark}>
            <SplitWords text={"Three finishes.\nOne silhouette."} delay={60} />
          </h2>
          <p className={`${s.lede} pu-reveal`} style={{ "--pu-delay": "200ms" } as CSSProperties}>
            Change the upholstery without changing the wood, the post or the shape.
          </p>

          <fieldset className={`${s.finishPicker} pu-reveal`} style={{ "--pu-delay": "260ms" } as CSSProperties}>
            <legend className={s.pickerHead}>
              <span>Choose a finish</span>
              <span className={s.pickerCount}>01 — {String(COLOURWAYS.length).padStart(2, "0")}</span>
            </legend>
            <div className={s.finishCards}>
              {COLOURWAYS.map((cw) => (
                <label key={cw.id} className={s.finishCard}>
                  <input
                    type="radio"
                    name="finish"
                    value={cw.id}
                    checked={cw.id === finish.id}
                    onChange={() => setFinish(cw.id)}
                    className={s.srInput}
                  />
                  <span className={s.finishDot} style={swatchStyle(cw.swatch)} aria-hidden="true">
                    <svg className={s.check} viewBox="0 0 12 12">
                      <path d="M3 6.2 5 8l4-4.2" />
                    </svg>
                  </span>
                  <span className={s.finishName}>{cw.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <p key={finish.id} className={s.finishNote}>
            {FINISH_NOTES[finish.id]}
          </p>

          <div className={s.buyRow}>
            <div>
              <span className={s.fieldLabel} id="qty-label">
                Quantity
              </span>
              <div className={s.stepper} role="group" aria-labelledby="qty-label">
                <button type="button" aria-label="One fewer" onClick={() => setQty(qty - 1)} disabled={qty <= 1}>
                  −
                </button>
                <output key={qty} className={s.qty} aria-live="polite">
                  {qty}
                </output>
                <button type="button" aria-label="One more" onClick={() => setQty(qty + 1)} disabled={qty >= 9}>
                  +
                </button>
              </div>
            </div>
            <div className={s.priceBlock}>
              <span className={s.fieldLabel}>Launch price · {PRICE.currency}</span>
              <span key={qty} className={s.bigPrice}>
                {formatPrice(PRICE.amount * qty)}
              </span>
              <span className={s.perUnit}>{qty > 1 ? `${formatPrice(PRICE.amount)} each` : "per tree"}</span>
            </div>
          </div>

          <button type="button" className={s.addBtn} onClick={addToBag} data-burst>
            <BagIcon />
            Add to bag
            <span className={s.addArrow}>
              <ArrowRight />
            </span>
          </button>
          <a href="#reserve" className={s.btnOutline}>
            Preview reservation
          </a>

          <p className={s.status} role="status">
            {toast ? (
              <span className={s.toast}>{toast}</span>
            ) : (
              <>
                <span className={s.statusDot} aria-hidden="true" />
                Reservations open after the first production run. No payment is taken here.
              </>
            )}
          </p>
        </div>
      </Reveal>

      <Reveal>
        <div className={`${s.finishStage} pu-reveal pu-reveal--rise`}>
          <div className={s.plate}>
            {COLOURWAYS.map((cw) => (
              <Image
                key={cw.id}
                src={cw.image}
                alt={cw.id === finish.id ? `${PRODUCT_NAME} cat tree in ${cw.name}` : ""}
                fill
                sizes="(max-width: 860px) 100vw, 55vw"
                className={s.plateImg}
                data-on={cw.id === finish.id ? "" : undefined}
              />
            ))}
          </div>
          <div className={s.plateFoot}>
            <span>{PRODUCT_NAME} No. 01</span>
            <span key={finish.id} className={s.plateFinish}>
              {finish.name}
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/**
 * The purchase bar that docks at the bottom once the hero has passed. It steps
 * aside while the configurator or the closing call to action is on screen,
 * since both already carry the same controls.
 */
export function PurchaseBar() {
  const { finish, qty, addToBag } = useShowroom();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("idea");
    const blockers = ["finishes", "reserve"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const seen = new Map<Element, boolean>();
    let pastHero = false;

    const decide = () => setShow(pastHero && ![...seen.values()].some(Boolean));

    const heroIo = new IntersectionObserver(([e]) => {
      pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      decide();
    });
    const blockIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.isIntersecting);
        decide();
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    if (hero) heroIo.observe(hero);
    blockers.forEach((b) => blockIo.observe(b));
    return () => {
      heroIo.disconnect();
      blockIo.disconnect();
    };
  }, []);

  return (
    <div className={s.bar} data-show={show ? "" : undefined} inert={!show}>
      <span className={s.barDot} style={swatchStyle(finish.swatch)} aria-hidden="true" />
      <span className={s.barName}>
        <strong>{PRODUCT_NAME} No. 01</strong>
        <span key={finish.id}>{finish.name}</span>
      </span>
      <span className={s.barPrice}>
        <strong>{formatPrice(PRICE.amount * qty)}</strong>
        <span>{PRICE.currency} · Preview</span>
      </span>
      <a href="#finishes" className={s.barLink}>
        Change finish <ArrowUpRight />
      </a>
      <button type="button" className={s.barAdd} onClick={addToBag} data-burst>
        <BagIcon /> Add to bag
      </button>
    </div>
  );
}

/** The updates sign-up. A preview only: the address never leaves the page. */
export function ShowroomSignup() {
  const [sent, setSent] = useState(false);
  return (
    <form
      className={s.signupForm}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <label className={s.fieldLabelInk} htmlFor="signup-email">
        Email
      </label>
      <div className={s.signupRow}>
        <input
          id="signup-email"
          type="email"
          required
          placeholder="you@example.com"
          className={s.input}
          disabled={sent}
        />
        <button type="submit" className={s.btnInk} disabled={sent} data-magnetic>
          {sent ? "You're on the list" : "Preview sign-up"} {!sent && <ArrowRight />}
        </button>
      </div>
      <p className={s.signupNote} role="status">
        {sent
          ? "Preview only: nothing was saved or sent."
          : "Your email is not saved or sent, and no subscription is created."}
      </p>
    </form>
  );
}

/** The closing panel's price line, tied to the picked finish and quantity. */
export function ReserveSummary() {
  const { finish, qty } = useShowroom();
  return (
    <>
      <p className={s.reservePrice}>
        <span className={s.eyebrow}>Launch price</span>
        <strong key={qty}>{formatPrice(PRICE.amount * qty)}</strong>
        <span className={s.reserveCur}>{PRICE.currency}</span>
      </p>
      <p className={s.reserveFinish}>
        <span className={s.barDot} style={swatchStyle(finish.swatch)} aria-hidden="true" />
        {finish.name} / Qty {qty}
        <a href="#finishes">Change</a>
      </p>
    </>
  );
}
