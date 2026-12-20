import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elevat AI | Digital Tools & Workbooks",
  description:
    "Practical digital tools and self-guided workbooks for founders and small teams. Start with the free Revenue Leak Check.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
