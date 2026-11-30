import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "./globals.css";
import "./opening.css";

export const metadata: Metadata = {
  title: "VELORA — Beyond Time",
  description: "Explore the V01 Meridian, an independent fictional watch design in titanium.",
  icons: { icon: (process.env.VELORA_BASE_PATH || "") + "/velora.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
