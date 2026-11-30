import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "B-Sector GameCP",
  description: "B-Sector game account control panel",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
