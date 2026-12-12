import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/brand/ada-mark.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/ada-badge.svg" }],
  },
  title: "Before You Sign — Seattle",
  description:
    "Every agency, permit and cost between you and opening day in Seattle — retrieved live from official sources, before you sign the lease.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col grain">{children}</body>
    </html>
  );
}
