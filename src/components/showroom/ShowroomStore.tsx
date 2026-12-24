"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { COLOURWAYS, PRICE } from "@/data/product";

export type Finish = (typeof COLOURWAYS)[number];

interface ShowroomState {
  finish: Finish;
  setFinish(id: Finish["id"]): void;
  qty: number;
  setQty(n: number): void;
  /** Items in the bag. A preview: nothing is stored or sent anywhere. */
  bag: number;
  addToBag(): void;
  /** Bumps on every add, so the nav badge can replay its pop. */
  bagPulse: number;
  /** The short status line shown after an add; empty when idle. */
  toast: string;
}

const Ctx = createContext<ShowroomState | null>(null);

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: PRICE.currency, maximumFractionDigits: 0 }).format(n);

/**
 * The page's one piece of shared state: which finish is picked, how many, and
 * what is in the (preview) bag. The configurator, the sticky purchase bar, the
 * nav's bag and the closing call to action all read it, so changing the finish
 * in one place changes it everywhere.
 */
export function ShowroomStore({ children }: { children: ReactNode }) {
  const [finishId, setFinishId] = useState<Finish["id"]>(COLOURWAYS[0].id);
  const [qty, setQtyRaw] = useState(1);
  const [bag, setBag] = useState(0);
  const [bagPulse, setBagPulse] = useState(0);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(0);

  const finish = COLOURWAYS.find((c) => c.id === finishId) ?? COLOURWAYS[0];

  const setQty = useCallback((n: number) => setQtyRaw(Math.max(1, Math.min(9, n))), []);

  const addToBag = useCallback(() => {
    setBag((b) => b + qty);
    setBagPulse((p) => p + 1);
    setToast(`${qty} × ${finish.name} added to bag (preview)`);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2800);
  }, [qty, finish.name]);

  const value = useMemo<ShowroomState>(
    () => ({ finish, setFinish: setFinishId, qty, setQty, bag, addToBag, bagPulse, toast }),
    [finish, qty, setQty, bag, addToBag, bagPulse, toast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShowroom() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShowroom must be used inside <ShowroomStore>");
  return v;
}
