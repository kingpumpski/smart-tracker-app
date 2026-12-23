import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "P.O.G Smart Tracker",
    template: "%s | P.O.G Smart Tracker",
  },
  description:
    "International cargo tracking, logistics operations and e-commerce by P.O.G Logistics.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
