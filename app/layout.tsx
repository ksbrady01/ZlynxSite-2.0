import Shell from "./Shell";
import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";
import "./interactions.css";

export const metadata: Metadata = {
  title: "ZLynx Enterprise | Facility Services & Staffing in Austin, TX",
  description:
    "Veteran-owned ZLynx Enterprise provides grounds maintenance, cleaning, floor care and administrative staffing for government and commercial facilities.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
