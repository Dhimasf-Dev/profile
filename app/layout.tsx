import type { Metadata } from "next";
import "./global.css";

export const metadata: Metadata = {
  title: "Frontend Developer — Portfolio",
  description: "Results-driven Frontend Developer with over 5 years of experience building high-performance, scalable web applications using React.js, Next.js, and TypeScript.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
