import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ELEVAT | AI Workflows and Digital Systems",
  description:
    "Practical AI workflows, digital products, and business automation for people building businesses.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
