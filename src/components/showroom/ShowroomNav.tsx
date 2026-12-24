"use client";

import Image from "next/image";
import { PRODUCT_NAME } from "@/data/product";
import logo from "@/images/brand/logo.svg";
import { useShowroom } from "./ShowroomStore";
import s from "./showroom.module.css";

const LINKS = [
  { href: "#idea", label: "The idea" },
  { href: "#design", label: "Design" },
  { href: "#finishes", label: "Finishes" },
  { href: "#specifications", label: "Specifications" },
];

/** A framed bar that floats over every section, dark on both grounds. */
export function ShowroomNav() {
  const { bag, bagPulse } = useShowroom();

  return (
    <header className={s.nav}>
      <a href="#idea" className={s.brand} aria-label={`${PRODUCT_NAME}, back to top`}>
        <Image src={logo} alt="" preload className={s.brandMark} />
        <span className={s.brandSub}>Cat tree No. 01</span>
      </a>

      <nav className={s.navLinks} aria-label="Sections">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} className={s.navLink}>
            {l.label}
          </a>
        ))}
      </nav>

      <div className={s.navEnd}>
        <a href="#finishes" className={s.navCta}>
          Choose your finish <ArrowUpRight />
        </a>
        <a href="#finishes" className={s.bagBtn} aria-label={`Bag, ${bag} item${bag === 1 ? "" : "s"}`}>
          <BagIcon />
          {bag > 0 && (
            <span key={bagPulse} className={s.bagCount}>
              {bag}
            </span>
          )}
        </a>
      </div>
    </header>
  );
}

export function ArrowUpRight() {
  return (
    <svg className={s.icon} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M4 10 10 4M5 4h5v5" />
    </svg>
  );
}

export function ArrowRight() {
  return (
    <svg className={s.icon} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 8h11M9.5 4l4 4-4 4" />
    </svg>
  );
}

export function ArrowDown() {
  return (
    <svg className={s.icon} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M7 2v10M3 8l4 4 4-4" />
    </svg>
  );
}

export function BagIcon() {
  return (
    <svg className={s.icon} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 6h12l-.8 9.2a1 1 0 0 1-1 .8H4.8a1 1 0 0 1-1-.8L3 6Z" />
      <path d="M6.2 6V4.8a2.8 2.8 0 0 1 5.6 0V6" />
    </svg>
  );
}
