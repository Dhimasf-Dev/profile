import type { Metadata } from "next";
import "./global.css";

export const metadata: Metadata = {
  title: "Software Engineer — Portfolio",
  description: "Results-driven Software Engineer with over 5 years of experience building high-performance, scalable web applications and AI-powered tools using React, Next.js, Vue 3, TypeScript, and NestJS.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
