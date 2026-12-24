import type { MeasureView, PartName } from "@/lib/catTreeScene";

/**
 * The six measurements in the specifications, with where each one is drawn on the
 * model. Coordinates are metres, Y up, in the space of cat-tree.glb.
 */
export interface Measure extends MeasureView {
  label: string;
  /** Numbers in braces are centimetres and convert with the unit switch. */
  value: string;
  note: string;
}

export const MEASURES: readonly Measure[] = [
  {
    id: "overall",
    label: "Overall",
    value: "{150} × {55} × {131}",
    note: "Length, depth and height, at the widest points.",
    focus: [],
    lines: [
      { from: [-0.75, 0, 0.36], to: [0.75, 0, 0.36], cm: 150 },
      { from: [0.85, 0, -0.275], to: [0.85, 0, 0.275], cm: 55 },
      { from: [0.85, 0, -0.275], to: [0.85, 1.31, -0.275], cm: 131 },
    ],
    view: { az: 0.5, up: 0.95, r: 4.5, at: [0.08, 0.6, 0] },
  },
  {
    id: "den",
    label: "Den interior",
    value: "{62} × {49} × {39}",
    note: "The space inside the curve, behind the slats.",
    focus: ["Base"],
    lines: [
      { from: [-0.73, 0.15, 0.3], to: [-0.11, 0.15, 0.3], cm: 62 },
      { from: [-0.06, 0.15, -0.245], to: [-0.06, 0.15, 0.245], cm: 49 },
      { from: [-0.06, 0.15, 0.245], to: [-0.06, 0.54, 0.245], cm: 39 },
    ],
    view: { az: 0.5, up: 0.75, r: 2.9, at: [-0.25, 0.36, 0] },
  },
  {
    id: "middle",
    label: "Middle platform",
    value: "{56} × {44}, at {78}",
    note: "The first step up, measured to the top of the cushion.",
    focus: ["PlatformMid"],
    lines: [
      { from: [0.13, 0.79, 0.27], to: [0.69, 0.79, 0.27], cm: 56, side: "below" },
      { from: [0.74, 0.79, -0.22], to: [0.74, 0.79, 0.22], cm: 44 },
      { from: [0.82, 0, 0.22], to: [0.82, 0.78, 0.22], cm: 78 },
    ],
    view: { az: 0.5, up: 1.05, r: 3.5, at: [0.35, 0.55, 0] },
  },
  {
    id: "top",
    label: "Top platform",
    value: "{50} × {48}, at {131}",
    note: "The lookout, and the highest point of the tree.",
    focus: ["PlatformTop"],
    lines: [
      { from: [0.12, 1.31, 0.29], to: [0.62, 1.31, 0.29], cm: 50, side: "below" },
      { from: [0.67, 1.31, -0.24], to: [0.67, 1.31, 0.24], cm: 48 },
      { from: [0.82, 0, 0.24], to: [0.82, 1.31, 0.24], cm: 131 },
    ],
    view: { az: 0.45, up: 1.25, r: 4.2, at: [0.3, 0.75, 0] },
  },
  {
    id: "post",
    label: "Sisal post",
    value: "Ø {11}, about {95} of wrap",
    note: "Sisal in reach from the deck and from the middle platform.",
    focus: ["Pole"],
    lines: [
      { from: [0.31, 1.0, 0.07], to: [0.43, 1.0, 0.07], cm: 11, prefix: "Ø ", side: "left" },
      { from: [0.52, 0.19, 0.06], to: [0.52, 0.7, 0.06], cm: 95, prefix: "about " },
      { from: [0.52, 0.79, 0.06], to: [0.52, 1.2, 0.06] },
    ],
    view: { az: 0.3, up: 0.35, r: 3.3, at: [0.37, 0.72, 0] },
  },
  {
    id: "clearance",
    label: "Clearance",
    value: "{12} under the deck",
    note: "The gap between the floor and the underside of the base.",
    focus: ["Base"],
    lines: [{ from: [0.2, 0, 0.28], to: [0.2, 0.12, 0.28], cm: 12 }],
    view: { az: 0.28, up: 0.1, r: 2.7, at: [0.05, 0.27, 0] },
  },
];

/** Which measurement a tap on each part of the model opens. */
export const PART_MEASURE: Record<PartName, string> = {
  Base: "den",
  Pole: "post",
  PlatformMid: "middle",
  PlatformTop: "top",
};
