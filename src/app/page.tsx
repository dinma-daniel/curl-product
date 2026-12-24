import type { Metadata } from "next";
import Image from "next/image";
import { Geist } from "next/font/google";
import type { CSSProperties } from "react";
import { CALLOUTS, COLOURWAYS, FEATURES, PRODUCT_NAME, SPECS } from "@/data/product";
import { MagneticField } from "@/components/MagneticField";
import { PawBurst } from "@/components/PawBurst";
import { Reveal } from "@/components/Reveal";
import { SplitWords } from "@/components/SplitWords";
import { ShowroomStore } from "@/components/showroom/ShowroomStore";
import { ArrowUpRight, ShowroomNav } from "@/components/showroom/ShowroomNav";
import { ShowroomHero } from "@/components/showroom/ShowroomHero";
import {
  PurchaseBar,
  ReserveSummary,
  ShowroomFinishes,
  ShowroomSignup,
} from "@/components/showroom/ShowroomCommerce";
import { ShowroomDimensions } from "@/components/showroom/ShowroomDimensions";
import logo from "@/images/brand/logo.svg";
import s from "@/components/showroom/showroom.module.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: `${PRODUCT_NAME} No. 01 · Showroom`,
  description: "The cat tree as a dark studio-commerce launch page: pinned 3D chapters, finishes and specifications.",
};

/** Bent ash, sisal, taupe and charcoal upholstery: the product's own palette. */
const PAW_COLOURS = ["#d9b893", "#b9a58a", "#b7aba2", "#f4efe7", "#8f8579"];

const DESIGN_TAGS = ["One continuous curve", "Ø 11 cm post", "Three cushioned levels", "12 cm clearance"];

const PILLAR_TAGS = ["Grip in every direction.", "A sofa cushion, not a scrap of carpet.", "Never hidden from the room."];

const DETAILS = [FEATURES[0].cards[0], FEATURES[1].cards[0], FEATURES[2].cards[2]];

const NOTES = [
  { title: "Assembly", copy: "Four parts, one hex key, around 15 minutes.", tag: "Base, post and two platforms." },
  { title: "Care", copy: "Covers unzip for washing; the wood wipes clean.", tag: "No polish needed." },
  { title: "Renewal", copy: "The post unscrews and can be re-wrapped or replaced.", tag: "Built to outlast the sisal." },
];

/**
 * The home page: a dark studio-commerce launch for the cat tree, with a
 * framed nav, a pinned five-chapter 3D hero, paper-ground story sections, a
 * finish configurator with a sticky purchase bar, an accordion spec sheet and
 * a giant-logo footer.
 */
export default function ShowroomPage() {
  return (
    <div className={`${s.root} ${geist.variable}`}>
      <ShowroomStore>
        <MagneticField />
        <PawBurst colours={PAW_COLOURS} />
        <ShowroomNav />

        <main>
          <ShowroomHero />

          {/* ------------------------------------------------ design grid */}
          <section id="design" className={`${s.paper} ${s.split}`} aria-labelledby="design-heading">
            <Reveal>
              <div className={s.splitLead}>
                <p className={`${s.eyebrow} pu-reveal`}>{PRODUCT_NAME} cat tree</p>
                <h2 id="design-heading" className={s.h2Caps}>
                  <SplitWords text={"Curved. Wrapped.\nCushioned."} delay={60} />
                </h2>
                <p className={`${s.ledeInk} pu-reveal`} style={{ "--pu-delay": "220ms" } as CSSProperties}>
                  Bent ash, natural sisal and woven upholstery in one piece of furniture.
                </p>
              </div>
            </Reveal>
            <Reveal>
              <ul className={s.featureGrid}>
                {CALLOUTS.map((c, i) => (
                  <li key={c.title} className={`${s.feature} pu-reveal`} style={{ "--pu-delay": `${i * 90}ms` } as CSSProperties}>
                    <span className={s.featureRule} aria-hidden="true" />
                    <p className={s.eyebrow}>{DESIGN_TAGS[i]}</p>
                    <h3 className={s.h3}>{c.title}</h3>
                    <p className={s.small}>{c.copy}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>

          {/* ------------------------------------------------ pillars */}
          <section className={`${s.paper2} ${s.split}`} aria-labelledby="pillars-heading">
            <Reveal>
              <div className={`${s.splitLead} ${s.sticky}`}>
                <p className={`${s.eyebrow} pu-reveal`}>Material engineering</p>
                <h2 id="pillars-heading" className={s.h2Ink}>
                  <SplitWords text={"The wood, the rope\nand the weave\ndo the work."} delay={60} step={40} />
                </h2>
                <p className={`${s.ledeInk} pu-reveal`} style={{ "--pu-delay": "260ms" } as CSSProperties}>
                  Each material is chosen for the job a cat gives it.
                </p>
              </div>
            </Reveal>
            <ol className={s.pillars}>
              {FEATURES.map((f, i) => (
                <Reveal key={f.id}>
                  <li className={`${s.pillar} pu-reveal`}>
                    <span className={s.pillarNum}>{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className={s.h3Lg}>{f.title}</h3>
                      <p className={s.body}>{f.lede}</p>
                      <p className={s.pillarTag}>{PILLAR_TAGS[i]}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </section>

          <ShowroomFinishes />

          {/* ------------------------------------------------ specifications */}
          <section id="specifications" className={s.dark2} aria-labelledby="specs-heading">
            <ShowroomDimensions>
            <Reveal>
              <div className={s.splitLead}>
                <p className={`${s.eyebrow} ${s.accent} pu-reveal`}>04 / Specifications</p>
                <h2 id="specs-heading" className={s.h2Dark}>
                  <SplitWords text={"The details.\nWithout the fuss."} delay={60} />
                </h2>
                <p className={`${s.lede} pu-reveal`} style={{ "--pu-delay": "200ms" } as CSSProperties}>
                  Pick a measurement and see it drawn on the tree.
                </p>
              </div>
            </Reveal>
            </ShowroomDimensions>

            <div className={s.split}>
            <Reveal>
              <div className={s.splitLead}>
                <h3 className={s.h3Lg}>Materials, care and assembly</h3>
                <p className={`${s.callout} pu-reveal`} style={{ "--pu-delay": "260ms" } as CSSProperties}>
                  Care and assembly figures are placeholders until the first production run confirms them.
                </p>
              </div>
            </Reveal>
            <Reveal>
              <div className={`${s.accordion} pu-reveal`}>
                {SPECS.map((g, i) => (
                  // `name` makes the group exclusive: opening one closes the rest.
                  <details key={g.id} name="specs" className={s.acc} open={i === 0}>
                    <summary className={s.accHead}>
                      <span className={s.accNum}>{String(i + 1).padStart(2, "0")}</span>
                      <span className={s.accTitle}>{g.label}</span>
                      <svg className={`${s.icon} ${s.chev}`} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="m4 6 4 4 4-4" />
                      </svg>
                    </summary>
                    <dl className={s.accBody}>
                      {g.rows.map((r) => (
                        <div key={r.field} className={s.accRow}>
                          <dt>{r.field}</dt>
                          <dd>{r.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                ))}
              </div>
            </Reveal>
            </div>
          </section>

          {/* ------------------------------------------------ details */}
          <section className={s.paper} aria-labelledby="details-heading">
            <div className={s.detailsHead}>
              <Reveal>
                <div>
                  <p className={`${s.eyebrow} ${s.accentInk} pu-reveal`}>05 / In every detail</p>
                  <h2 id="details-heading" className={s.h2Ink}>
                    <SplitWords text={"Made to belong.\nBuilt to climb."} delay={60} />
                  </h2>
                </div>
              </Reveal>
              <Reveal>
                <p className={`${s.ledeInk} pu-reveal`} style={{ "--pu-delay": "180ms" } as CSSProperties}>
                  From the wrapped post to the splayed legs, every detail has a job.
                </p>
              </Reveal>
            </div>
            <Reveal>
              <ul className={s.detailCards}>
                {DETAILS.map((d, i) => (
                  <li key={d.label} className={`${s.detailCard} pu-reveal pu-reveal--rise`} style={{ "--pu-delay": `${i * 100}ms` } as CSSProperties}>
                    <div className={s.detailMedia}>
                      <Image src={d.image} alt={d.alt} fill placeholder="blur" sizes="(max-width: 860px) 100vw, 33vw" className={s.detailImg} />
                    </div>
                    <div className={s.detailCap}>
                      <span className={s.pillarNum}>{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className={s.h3}>{d.label}</h3>
                        <p className={s.small}>{d.copy}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal>
              <ul className={s.notes}>
                {NOTES.map((n, i) => (
                  <li key={n.title} className="pu-reveal" style={{ "--pu-delay": `${i * 90}ms` } as CSSProperties}>
                    <h3 className={s.h4}>{n.title}</h3>
                    <p className={s.small}>{n.copy}</p>
                    <p className={s.tiny}>{n.tag}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>

          {/* ------------------------------------------------ updates */}
          <section id="updates" className={`${s.paper2} ${s.split} ${s.updates}`} aria-labelledby="updates-heading">
            <Reveal>
              <div className={s.splitLead}>
                <p className={`${s.eyebrow} pu-reveal`}>Updates</p>
                <h2 id="updates-heading" className={s.h2InkSm}>
                  <SplitWords text={"Join the workshop\nbriefing."} delay={60} />
                </h2>
                <p className={`${s.ledeInk} pu-reveal`} style={{ "--pu-delay": "200ms" } as CSSProperties}>
                  Production timing, finish samples and the first reservation window.
                </p>
              </div>
            </Reveal>
            <Reveal>
              <div className="pu-reveal" style={{ "--pu-delay": "160ms" } as CSSProperties}>
                <ShowroomSignup />
              </div>
            </Reveal>
          </section>

          {/* ------------------------------------------------ reserve */}
          <section id="reserve" className={`${s.dark} ${s.reserve}`} aria-labelledby="reserve-heading">
            <Reveal>
              <div className={`${s.reservePlate} pu-reveal pu-reveal--rise`}>
                <Image src={COLOURWAYS[0].image} alt="" fill sizes="(max-width: 860px) 100vw, 45vw" className={s.plateImgStatic} />
              </div>
            </Reveal>
            <Reveal>
              <div className={s.reserveCopy}>
                <p className={`${s.eyebrow} pu-reveal`}>{PRODUCT_NAME} No. 01 / Your next living room</p>
                <h2 id="reserve-heading" className={s.heroTitleStatic}>
                  <SplitWords text={"Ready to\nbe climbed?"} delay={80} step={70} />
                </h2>
                <p className={`${s.lede} pu-reveal`} style={{ "--pu-delay": "260ms" } as CSSProperties}>
                  Pick a finish and try the reservation flow. This is a preview, so nothing is charged or placed.
                </p>
                <div className="pu-reveal" style={{ "--pu-delay": "320ms" } as CSSProperties}>
                  <ReserveSummary />
                </div>
                <div className={`${s.heroActions} pu-reveal`} style={{ "--pu-delay": "380ms" } as CSSProperties}>
                  <a href="#finishes" className={s.btnPrimary} data-magnetic>
                    Preview reservation <ArrowUpRight />
                  </a>
                  <a href="#updates" className={s.btnUnderline}>
                    Explore launch updates
                  </a>
                </div>
              </div>
            </Reveal>
          </section>
        </main>

        <footer className={s.footer}>
          <div className={s.footTop}>
            <div>
              <Image src={logo} alt={PRODUCT_NAME} className={s.footBrand} />
              <p className={s.tiny}>Cat tree No. 01 / Furniture that cats climb.</p>
            </div>
            <nav className={s.footLinks} aria-label="Footer">
              <a href="#idea">The idea</a>
              <a href="#design">Design</a>
              <a href="#finishes">Finishes</a>
              <a href="#specifications">Specifications</a>
            </nav>
          </div>
          <div className={s.footBottom}>
            <span>{PRODUCT_NAME} / Showroom preview</span>
            <a href="#idea">Back to top ↑</a>
          </div>
          <Image src={logo} alt="" className={s.footGhost} />
        </footer>

        <PurchaseBar />
      </ShowroomStore>
    </div>
  );
}
