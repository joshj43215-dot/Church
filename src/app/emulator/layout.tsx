import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Phone Preview | St. Benedict Mission",
  description: "Preview the St. Benedict Mission website at phone sizes.",
  robots: { index: false, follow: false },
};

export default function EmulatorLayout({ children }: { children: ReactNode }) {
  return children;
}
