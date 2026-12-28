import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Inter, Noto_Serif_SC } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const body = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex" });
// Chinese glyphs come in many small files; the browser fetches only the ones it needs.
const chinese = Noto_Serif_SC({ weight: "400", preload: false, variable: "--font-noto-sc" });

export const metadata: Metadata = site.meta;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} ${mono.variable} ${chinese.variable}`}
    >
      <body>
        <a href="#main" className="skip-link">
          {site.ui.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
