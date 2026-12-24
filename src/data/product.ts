import type { StaticImageData } from "next/image";

import sisalWrap from "@/images/product/m-sisal-wrap.jpg";
import sisalHeight from "@/images/product/m-sisal-height.jpg";
import sisalStrand from "@/images/product/m-sisal-strand.jpg";
import fabricWeave from "@/images/product/m-fabric-weave.jpg";
import fabricTwotone from "@/images/product/m-fabric-twotone.jpg";
import fabricDen from "@/images/product/m-fabric-den.jpg";
import woodCurve from "@/images/product/m-wood-curve.jpg";
import woodSlats from "@/images/product/m-wood-slats.jpg";
import woodLegs from "@/images/product/m-wood-legs.jpg";
import cwCharcoalTaupe from "@/images/product/c-charcoal-taupe.jpg";
import cwCharcoal from "@/images/product/c-charcoal.jpg";
import cwTaupe from "@/images/product/c-taupe.jpg";
import heroPoster from "@/images/product/hero-poster.jpg";

/**
 * Every still on the page is rendered from design/cat-tree.blend, and every
 * number below is measured off that model. Anything the model cannot tell us
 * — care, assembly, what ships in the box — is marked PLACEHOLDER and needs
 * confirming before this goes anywhere public.
 */

/**
 * The brand switch: "Elm" or "Curl". The text follows this at once; run
 * `node design/logo/build.mjs` afterwards to swap the logo and icons to match.
 */
export const PRODUCT_NAME = "Curl";

export const HERO = {
  poster: heroPoster,
  posterAlt:
    "The cat tree: a bent-wood den with slatted sides, a sisal post, and two upholstered platforms",
};

export const CALLOUTS = [
  {
    title: "Bent-wood den",
    copy: "One continuous curve forms the floor, back and roof, with a slatted front to watch the room through.",
    image: woodCurve,
  },
  {
    title: "Sisal post",
    copy: "Three-strand natural sisal, wound by hand around an 11 cm post that runs the full height.",
    image: sisalWrap,
  },
  {
    title: "Upholstered platforms",
    copy: "Crowned cushions in a heathered weave, seamed into quarters so they sit soft and stay square.",
    image: fabricTwotone,
  },
  {
    title: "Mid-century legs",
    copy: "Four tapered legs splay out from the corners and lift the whole piece 12 cm off the floor.",
    image: woodLegs,
  },
] as const;

export interface FeatureCard {
  label: string;
  copy: string;
  image: StaticImageData;
  alt: string;
}

export interface Feature {
  id: string;
  eyebrow: string;
  title: string;
  lede: string;
  cards: FeatureCard[];
}

export const FEATURES: Feature[] = [
  {
    id: "scratch",
    eyebrow: "Sisal",
    title: "Built to be scratched",
    lede: "The post is the part that works hardest, so it gets the most material: natural sisal, wound tight enough to take a full-stretch pull.",
    cards: [
      {
        label: "Hand-wrapped",
        copy: "Wound turn by turn, so the texture is uneven in the way claws like.",
        image: sisalWrap,
        alt: "Close-up of hand-wrapped sisal rope around the post",
      },
      {
        label: "Full-stretch height",
        copy: "Sisal runs from the deck to the top platform — around 95 cm of it.",
        image: sisalHeight,
        alt: "The sisal post rising through the taupe middle platform",
      },
      {
        label: "Three-strand twist",
        copy: "8.5 mm rope with a visible lay, for grip in every direction.",
        image: sisalStrand,
        alt: "Macro of the twisted strands in the sisal rope",
      },
    ],
  },
  {
    id: "nap",
    eyebrow: "Upholstery",
    title: "Made for napping",
    lede: "Three soft surfaces at three heights, each finished like a sofa cushion rather than a scrap of carpet.",
    cards: [
      {
        label: "Heathered weave",
        copy: "A melange yarn that hides hair and wear between vacuums.",
        image: fabricWeave,
        alt: "Close-up of the charcoal heathered woven upholstery",
      },
      {
        label: "Two-tone platforms",
        copy: "Taupe in the middle, charcoal at the top and on the deck.",
        image: fabricTwotone,
        alt: "The taupe middle platform meeting the sisal post",
      },
      {
        label: "A den with a view",
        copy: "The deck cushion runs right inside, behind the slats.",
        image: fabricDen,
        alt: "The cushioned floor of the den seen through the wooden slats",
      },
    ],
  },
  {
    id: "furniture",
    eyebrow: "Wood",
    title: "Furniture, not a cat tree",
    lede: "It is built from the same moves as a mid-century side table, so it can stand in the living room instead of being hidden from it.",
    cards: [
      {
        label: "One bent-wood curve",
        copy: "Floor, back and roof in a single sweep, with the grain following it round.",
        image: woodCurve,
        alt: "The curved bent-wood end of the den",
      },
      {
        label: "Slatted den",
        copy: "Four slats front and back — private, but never closed in.",
        image: woodSlats,
        alt: "Close-up of the vertical wooden slats on the den",
      },
      {
        label: "Splayed legs",
        copy: "Tapered and angled out, like the furniture it sits beside.",
        image: woodLegs,
        alt: "One of the tapered, splayed wooden legs",
      },
    ],
  },
];

export interface SpecRow {
  field: string;
  value: string;
}

/** Dimensions live in measures.ts, next to where they are drawn. */
export const SPECS: { id: string; label: string; rows: SpecRow[] }[] = [
  {
    id: "materials",
    label: "Materials",
    rows: [
      { field: "Den", value: "Bent ash shell, single continuous curve" },
      { field: "Slats and legs", value: "Solid ash" },
      { field: "Scratching post", value: "Three-strand natural sisal, 8.5 mm" },
      { field: "Upholstery", value: "Heathered woven fabric, crowned and quarter-seamed" },
      { field: "Colourways", value: "Charcoal & Taupe, Charcoal, Taupe" },
    ],
  },
  {
    // PLACEHOLDER — not derivable from the model.
    id: "care",
    label: "Care",
    rows: [
      { field: "Cushions", value: "Covers unzip and remove for washing" },
      { field: "Sisal", value: "Post unscrews and can be re-wrapped or replaced" },
      { field: "Wood", value: "Wipe with a damp cloth; no polish needed" },
    ],
  },
  {
    // PLACEHOLDER — not derivable from the model.
    id: "assembly",
    label: "Assembly",
    rows: [
      { field: "Parts", value: "Four: base, post and two platforms" },
      { field: "Tools", value: "One hex key, included" },
      { field: "Time", value: "Around 15 minutes" },
    ],
  },
];

export const COLOURWAYS = [
  { id: "charcoal-taupe", name: "Charcoal & Taupe", swatch: ["#2f2f31", "#a8998b"], image: cwCharcoalTaupe },
  { id: "charcoal", name: "Charcoal", swatch: ["#2f2f31", "#2f2f31"], image: cwCharcoal },
  { id: "taupe", name: "Taupe", swatch: ["#a8998b", "#a8998b"], image: cwTaupe },
] as const;

/**
 * PLACEHOLDER — no price has been set. The commerce layout needs a
 * figure to lay out against; replace this before anything goes public.
 */
export const PRICE = { amount: 640, currency: "USD" } as const;
