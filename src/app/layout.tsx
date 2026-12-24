import type { Metadata } from "next";
import Script from "next/script";
import { PRODUCT_NAME } from "@/data/product";
import "./globals.css";

/**
 * Arms the scroll reveals before the first paint, which is the only way to
 * avoid a flash: the server sends everything visible, so if the hidden state
 * were applied by React it would land after the page had already been drawn.
 *
 * The timeout is the safety net. If hydration never happens — a chunk fails,
 * an error throws — nothing would ever reveal itself, so the flag comes back
 * off and the page renders plainly. `data-hydrated` is set by the first Reveal
 * that mounts, and cancels it.
 */
const ARM_MOTION = `(function(){var d=document.documentElement;d.dataset.motion="1";
setTimeout(function(){if(!d.dataset.hydrated)d.removeAttribute("data-motion")},4000)})()`;

export const metadata: Metadata = {
  title: `${PRODUCT_NAME} No. 01`,
  description:
    "A cat tree built like furniture: bent wood, hand-wrapped sisal and two upholstered platforms.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the inline script writes data-motion onto
    // <html> before React hydrates, so that mismatch is deliberate.
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="arm-motion" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: ARM_MOTION }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
